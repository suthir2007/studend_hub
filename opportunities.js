const express = require('express');
const router = express.Router();
const { Job, Internship, Scholarship, User } = require('../models');
const { protect } = require('./authMiddleware');

// Helper to filter items by search query and district
const filterItems = (items, search, district, fieldsToSearch = []) => {
  let filtered = [...items];
  
  if (district && district !== 'All') {
    filtered = filtered.filter(item => item.district === district);
  }
  
  if (search) {
    const term = search.toLowerCase();
    filtered = filtered.filter(item => {
      return fieldsToSearch.some(field => {
        const val = item[field];
        if (Array.isArray(val)) {
          return val.some(v => v.toLowerCase().includes(term));
        }
        return val && val.toLowerCase().includes(term);
      });
    });
  }
  
  return filtered;
};

// @route   GET /api/opportunities/jobs
// @desc    Get all jobs (with query filters)
// @access  Public
router.get('/jobs', async (req, res) => {
  try {
    const { search, district } = req.query;
    const allJobs = await Job.find({});
    const jobs = filterItems(allJobs, search, district, ['title', 'company', 'description', 'skillsRequired']);
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving jobs' });
  }
});

// @route   GET /api/opportunities/internships
// @desc    Get all internships (with query filters)
// @access  Public
router.get('/internships', async (req, res) => {
  try {
    const { search, district } = req.query;
    const allInternships = await Internship.find({});
    const internships = filterItems(allInternships, search, district, ['title', 'company', 'description', 'skillsRequired']);
    res.json(internships);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving internships' });
  }
});

// @route   GET /api/opportunities/scholarships
// @desc    Get all scholarships (with query filters)
// @access  Public
router.get('/scholarships', async (req, res) => {
  try {
    const { search, district, type } = req.query;
    let allScholarships = await Scholarship.find({});
    
    if (type && type !== 'All') {
      allScholarships = allScholarships.filter(s => s.type === type);
    }
    
    const scholarships = filterItems(allScholarships, search, district, ['title', 'provider', 'description', 'eligibility']);
    res.json(scholarships);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving scholarships' });
  }
});

// @route   POST /api/opportunities/bookmark
// @desc    Toggle bookmark for an opportunity (job/internship/scholarship/course)
// @access  Private
router.post('/bookmark', protect, async (req, res) => {
  try {
    const { opportunityId, opportunityType } = req.body;
    
    if (!opportunityId || !opportunityType) {
      return res.status(400).json({ message: 'Missing opportunity details' });
    }

    const typePlural = opportunityType.toLowerCase() + 's';
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const bookmarks = user.bookmarks || { jobs: [], internships: [], scholarships: [], courses: [] };
    if (!bookmarks[typePlural]) {
      bookmarks[typePlural] = [];
    }

    const index = bookmarks[typePlural].indexOf(opportunityId);
    let bookmarked = false;
    
    if (index > -1) {
      bookmarks[typePlural].splice(index, 1);
    } else {
      bookmarks[typePlural].push(opportunityId);
      bookmarked = true;
    }

    await User.findByIdAndUpdate(req.user._id, { $set: { bookmarks } });
    res.json({ bookmarked, bookmarks });
  } catch (error) {
    console.error('Bookmark Error:', error);
    res.status(500).json({ message: 'Failed to bookmark opportunity' });
  }
});

// @route   POST /api/opportunities/apply
// @desc    Apply for an opportunity
// @access  Private
router.post('/apply', protect, async (req, res) => {
  try {
    const { opportunityId, opportunityType } = req.body;
    
    if (!opportunityId || !opportunityType) {
      return res.status(400).json({ message: 'Missing opportunity details' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify opportunity type matching
    let exists = false;
    if (opportunityType === 'job') exists = await Job.findById(opportunityId);
    else if (opportunityType === 'internship') exists = await Internship.findById(opportunityId);
    else if (opportunityType === 'scholarship') exists = await Scholarship.findById(opportunityId);
    else if (opportunityType === 'event') exists = await Event.findById(opportunityId);

    if (!exists) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    const applications = user.applications || [];
    const alreadyApplied = applications.some(
      app => app.opportunityId === opportunityId && app.opportunityType === opportunityType
    );

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this opportunity' });
    }

    const newApplication = {
      opportunityId,
      opportunityType,
      status: 'Applied',
      appliedAt: new Date()
    };

    applications.push(newApplication);
    await User.findByIdAndUpdate(req.user._id, { $set: { applications } });

    // Send confirmation notification
    const notifications = user.notifications || [];
    notifications.unshift({
      title: `Application Submitted`,
      message: `Your application for '${exists.title || exists.name}' has been successfully logged!`,
      type: 'General',
      read: false,
      createdAt: new Date()
    });
    await User.findByIdAndUpdate(req.user._id, { $set: { notifications } });

    res.json({ message: 'Application submitted successfully', applications });
  } catch (error) {
    console.error('Application Error:', error);
    res.status(500).json({ message: 'Failed to submit application' });
  }
});

module.exports = router;
