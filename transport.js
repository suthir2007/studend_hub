const express = require('express');
const router = express.Router();
const { Announcement } = require('../models');

// Static bus routes - easy to read and manage
const BUS_ROUTES = [
  {
    routeId: 'R1',
    busNo: 'B-01',
    driverName: 'Ramesh Kumar',
    driverPhone: '+91 98765 43210',
    startLocation: 'Tambaram East',
    stops: ['Tambaram East', 'Chromepet', 'Pallavaram', 'Guindy', 'College Campus'],
    departureTime: '07:30 AM',
    status: 'On Time'
  },
  {
    routeId: 'R2',
    busNo: 'B-02',
    driverName: 'Senthil Vel',
    driverPhone: '+91 98765 43211',
    startLocation: 'Koyambedu (CMBT)',
    stops: ['Koyambedu', 'Vadapalani', 'Ashok Nagar', 'Porur', 'College Campus'],
    departureTime: '07:00 AM',
    status: 'Delayed (10 mins)'
  },
  {
    routeId: 'R3',
    busNo: 'B-03',
    driverName: 'Murugan Swamy',
    driverPhone: '+91 98765 43212',
    startLocation: 'Velachery',
    stops: ['Velachery', 'Medavakkam', 'Perumbakkam', 'Sholinganallur', 'College Campus'],
    departureTime: '07:15 AM',
    status: 'On Time'
  },
  {
    routeId: 'R4',
    busNo: 'B-04',
    driverName: 'David Raj',
    driverPhone: '+91 98765 43213',
    startLocation: 'Avadi',
    stops: ['Avadi', 'Ambattur OT', 'Poonamallee Bypass', 'College Campus'],
    departureTime: '06:45 AM',
    status: 'On Time'
  },
  {
    routeId: 'R5',
    busNo: 'B-05',
    driverName: 'Abdul Rahman',
    driverPhone: '+91 98765 43214',
    startLocation: 'Adyar',
    stops: ['Adyar Bus Terminus', 'Thiruvanmiyur', 'ECR Toll Plaza', 'College Campus'],
    departureTime: '07:20 AM',
    status: 'On Maintenance'
  }
];

// @route   GET /api/transport/routes
// @desc    Get all college bus routes
// @access  Public
router.get('/routes', (req, res) => {
  res.json(BUS_ROUTES);
});

// @route   GET /api/transport/announcements
// @desc    Get all transport-related announcements
// @access  Public
router.get('/announcements', async (req, res) => {
  try {
    const announcements = await Announcement.find({ type: 'Transport' });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving transport announcements' });
  }
});

module.exports = router;
