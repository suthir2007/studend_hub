const express = require('express');
const router = express.Router();
const { User, Course, Scholarship, Job, Internship, Event, Announcement } = require('../models');
const { protect, admin } = require('./authMiddleware');

// Gate all routes in this file for admins only
router.use(protect, admin);

// @route   GET /api/admin/stats
// @desc    Get dashboard metrics & analytics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    const studentCount = await User.countDocuments({ role: 'student' });
    const courseCount = await Course.countDocuments({});
    const jobCount = await Job.countDocuments({});
    const internshipCount = await Internship.countDocuments({});
    const scholarshipCount = await Scholarship.countDocuments({});
    const eventCount = await Event.countDocuments({});
    const announcementCount = await Announcement.countDocuments({});

    // Read users to analyze applications count and skill tags for charts
    const students = await User.find({ role: 'student' });
    let totalApplications = 0;
    const districtDistribution = {};
    const skillDistribution = {};

    students.forEach(student => {
      totalApplications += (student.applications || []).length;
      
      const district = student.profile?.district || 'Unspecified';
      districtDistribution[district] = (districtDistribution[district] || 0) + 1;
      
      const skills = student.profile?.skills || [];
      skills.forEach(skill => {
        const cleanSkill = skill.trim();
        if (cleanSkill) {
          skillDistribution[cleanSkill] = (skillDistribution[cleanSkill] || 0) + 1;
        }
      });
    });

    res.json({
      counters: {
        students: studentCount,
        courses: courseCount,
        jobs: jobCount,
        internships: internshipCount,
        scholarships: scholarshipCount,
        events: eventCount,
        announcements: announcementCount,
        applications: totalApplications
      },
      districtDistribution,
      skillDistribution
    });
  } catch (error) {
    console.error('Admin Stats Error:', error);
    res.status(500).json({ message: 'Error retrieving statistics' });
  }
});

// @route   GET /api/admin/students
// @desc    Get list of all students
// @access  Private/Admin
router.get('/students', async (req, res) => {
  try {
    const students = await User.find({ role: 'student' });
    // Sanitize passwords out
    const cleanStudents = students.map(s => ({
      _id: s._id,
      name: s.name,
      email: s.email,
      profile: s.profile,
      applicationsCount: (s.applications || []).length,
      bookmarksCount: Object.values(s.bookmarks || {}).reduce((a, b) => a + (b ? b.length : 0), 0)
    }));
    res.json(cleanStudents);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving students' });
  }
});

// Generic CRUD Creator
const setupCRUD = (pathName, Model) => {
  // Create
  router.post(`/${pathName}`, async (req, res) => {
    try {
      const newItem = await Model.create(req.body);
      res.status(201).json(newItem);
    } catch (e) {
      res.status(400).json({ message: `Failed to create ${pathName}` });
    }
  });

  // Update
  router.put(`/${pathName}/:id`, async (req, res) => {
    try {
      const updatedItem = await Model.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
      if (!updatedItem) return res.status(404).json({ message: 'Item not found' });
      res.json(updatedItem);
    } catch (e) {
      res.status(400).json({ message: `Failed to update ${pathName}` });
    }
  });

  // Delete
  router.delete(`/${pathName}/:id`, async (req, res) => {
    try {
      const result = await Model.findByIdAndDelete(req.params.id);
      if (!result) return res.status(404).json({ message: 'Item not found' });
      res.json({ message: 'Deleted successfully' });
    } catch (e) {
      res.status(400).json({ message: `Failed to delete ${pathName}` });
    }
  });
};

setupCRUD('courses', Course);
setupCRUD('scholarships', Scholarship);
setupCRUD('jobs', Job);
setupCRUD('internships', Internship);
setupCRUD('events', Event);

// @route   POST /api/admin/announcements
// @desc    Create announcement and broadcast notifications to students
// @access  Private/Admin
router.post('/announcements', async (req, res) => {
  try {
    const { title, content, type, targetDistrict } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const newAnnouncement = await Announcement.create({
      title,
      content,
      type: type || 'General',
      date: new Date().toLocaleDateString(),
      targetDistrict: targetDistrict || 'All'
    });

    // Broadcast to users matching district or all
    const filter = { role: 'student' };
    if (targetDistrict && targetDistrict !== 'All') {
      filter['profile.district'] = targetDistrict;
    }

    const students = await User.find(filter);
    const notificationPayload = {
      title: `New Announcement: ${title}`,
      message: content,
      type: type || 'General',
      read: false,
      createdAt: new Date()
    };

    for (const student of students) {
      const notifications = student.notifications || [];
      notifications.unshift(notificationPayload);
      await User.findByIdAndUpdate(student._id, { $set: { notifications } });
    }

    res.status(201).json(newAnnouncement);
  } catch (error) {
    console.error('Broadcast Error:', error);
    res.status(500).json({ message: 'Announcement broadcast failed' });
  }
});

module.exports = router;
