const express = require('express');
const router = express.Router();
const { Event, User } = require('../models');
const { protect } = require('./authMiddleware');

// @route   GET /api/events
// @desc    Get all events (with filters)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, type, district } = req.query;
    let events = await Event.find({});
    
    if (type && type !== 'All') {
      events = events.filter(e => e.type === type);
    }
    
    if (district && district !== 'All') {
      events = events.filter(e => e.district === district);
    }
    
    if (search) {
      const term = search.toLowerCase();
      events = events.filter(e => 
        e.title.toLowerCase().includes(term) || 
        e.organizer.toLowerCase().includes(term) ||
        e.description.toLowerCase().includes(term) ||
        e.location.toLowerCase().includes(term)
      );
    }
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving events' });
  }
});

// @route   POST /api/events/register/:id
// @desc    Register for a college event
// @access  Private
router.post('/register/:id', protect, async (req, res) => {
  try {
    const eventId = req.params.id;
    const event = await Event.findById(eventId);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if already registered in applications
    const applications = user.applications || [];
    const alreadyRegistered = applications.some(
      app => app.opportunityId === eventId && app.opportunityType === 'event'
    );

    if (alreadyRegistered) {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    // Add registration record to student applications
    const newRegistration = {
      opportunityId: eventId,
      opportunityType: 'event',
      status: 'Registered',
      appliedAt: new Date()
    };
    
    applications.push(newRegistration);
    await User.findByIdAndUpdate(req.user._id, { $set: { applications } });

    // Pushes registration success notification
    const notifications = user.notifications || [];
    notifications.unshift({
      title: `Event Registration Confirmed`,
      message: `You are successfully registered for '${event.title}' organized by ${event.organizer}.`,
      type: 'Academics',
      read: false,
      createdAt: new Date()
    });
    await User.findByIdAndUpdate(req.user._id, { $set: { notifications } });

    res.json({ message: 'Registered successfully', applications });
  } catch (error) {
    console.error('Event Registration Error:', error);
    res.status(500).json({ message: 'Failed to register for event' });
  }
});

module.exports = router;
