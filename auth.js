const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { protect } = require('./authMiddleware');

const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('FATAL: JWT_SECRET environment variable is not defined.');
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// @route   POST /api/auth/register
// @desc    Register a new user (student or admin)
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters long' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long' });
    }

    if (role === 'admin') {
      return res.status(403).json({ message: 'Cannot self-register as an administrator' });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'student',
      profile: {
        department: '',
        yearOfStudy: '',
        skills: [],
        district: '',
        bio: '',
        phone: '',
        resumeUrl: ''
      },
      bookmarks: {
        jobs: [],
        internships: [],
        scholarships: [],
        courses: []
      },
      applications: [],
      notifications: [{
        title: 'Welcome to Student Hub!',
        message: 'Successfully registered. Complete your academic profile to receive optimized recommendations!',
        type: 'General',
        read: false,
        createdAt: new Date()
      }]
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Registration failed due to a server error' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Login failed due to a server error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get user profile data
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    res.json({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      profile: req.user.profile,
      bookmarks: req.user.bookmarks || { jobs: [], internships: [], scholarships: [], courses: [] },
      applications: req.user.applications || [],
      notifications: req.user.notifications || []
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving profile' });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile data
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const { department, yearOfStudy, skills, district, bio, phone, resumeUrl } = req.body;
    
    const updatedProfile = {
      ...req.user.profile,
      department: department !== undefined ? department : req.user.profile.department,
      yearOfStudy: yearOfStudy !== undefined ? yearOfStudy : req.user.profile.yearOfStudy,
      skills: skills !== undefined ? (Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())) : req.user.profile.skills,
      district: district !== undefined ? district : req.user.profile.district,
      bio: bio !== undefined ? bio : req.user.profile.bio,
      phone: phone !== undefined ? phone : req.user.profile.phone,
      resumeUrl: resumeUrl !== undefined ? resumeUrl : req.user.profile.resumeUrl
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { profile: updatedProfile } },
      { new: true }
    );

    res.json({
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      profile: updatedUser.profile
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ message: 'Profile update failed' });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Mock Password Reset Flow
// @access  Public
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'No student/admin registered with this email address' });
    }
    
    // In a production app, we would send a link. Here, we'll return a mock success response
    res.json({ message: `A password reset link has been dispatched to ${email}. Check your spam if not received within 5 minutes.` });
  } catch (error) {
    res.status(500).json({ message: 'Password reset failed' });
  }
});

module.exports = router;
