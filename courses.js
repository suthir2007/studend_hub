const express = require('express');
const router = express.Router();
const { Course } = require('../models');

// @route   GET /api/courses
// @desc    Get all courses (with filters)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, type } = req.query;
    let courses = await Course.find({});
    
    if (type && type !== 'All') {
      courses = courses.filter(c => c.type === type);
    }
    
    if (search) {
      const term = search.toLowerCase();
      courses = courses.filter(c => 
        c.title.toLowerCase().includes(term) || 
        c.provider.toLowerCase().includes(term) ||
        c.description.toLowerCase().includes(term) ||
        c.skillsLearned.some(skill => skill.toLowerCase().includes(term))
      );
    }
    
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving courses' });
  }
});

module.exports = router;
