const createModel = require('./modelFactory');

// User Schema Definition
const UserSchema = {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  profile: {
    department: { type: String, default: '' },
    yearOfStudy: { type: String, default: '' },
    skills: { type: [String], default: [] },
    district: { type: String, default: '' },
    bio: { type: String, default: '' },
    phone: { type: String, default: '' },
    resumeUrl: { type: String, default: '' }
  },
  bookmarks: {
    jobs: { type: [String], default: [] },
    internships: { type: [String], default: [] },
    scholarships: { type: [String], default: [] },
    courses: { type: [String], default: [] }
  },
  applications: [{
    opportunityId: { type: String },
    opportunityType: { type: String }, // 'job', 'internship', 'scholarship', 'event'
    status: { type: String, default: 'Applied' }, // 'Applied', 'Under Review', 'Accepted', 'Rejected'
    appliedAt: { type: Date, default: Date.now }
  }],
  notifications: [{
    title: { type: String },
    message: { type: String },
    type: { type: String, default: 'General' }, // 'General', 'Transport', 'Academics', 'Urgent'
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }]
};

// Course Schema Definition
const CourseSchema = {
  title: { type: String, required: true },
  provider: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['Free', 'Paid', 'Skill Development', 'Certification'], default: 'Free' },
  duration: { type: String, default: '' },
  price: { type: String, default: 'Free' },
  skillsLearned: { type: [String], default: [] },
  link: { type: String, default: '' },
  rating: { type: Number, default: 4.5 },
  imageUrl: { type: String, default: '' }
};

// Scholarship Schema Definition
const ScholarshipSchema = {
  title: { type: String, required: true },
  provider: { type: String, required: true },
  description: { type: String, default: '' },
  amount: { type: String, default: '' },
  deadline: { type: String, default: '' },
  eligibility: { type: String, default: '' },
  type: { type: String, enum: ['Government', 'Private'], default: 'Government' },
  district: { type: String, default: '' },
  link: { type: String, default: '' }
};

// Job Schema Definition
const JobSchema = {
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['Full-time', 'Part-time', 'Campus Placement'], default: 'Full-time' },
  district: { type: String, default: '' },
  location: { type: String, default: '' },
  salary: { type: String, default: '' },
  skillsRequired: { type: [String], default: [] },
  link: { type: String, default: '' }
};

// Internship Schema Definition
const InternshipSchema = {
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, default: 'Internship' },
  duration: { type: String, default: '' },
  stipend: { type: String, default: '' },
  district: { type: String, default: '' },
  location: { type: String, default: '' },
  skillsRequired: { type: [String], default: [] },
  link: { type: String, default: '' }
};

// Event Schema Definition
const EventSchema = {
  title: { type: String, required: true },
  organizer: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['Symposium', 'Workshop', 'Hackathon', 'Seminar', 'Cultural'], default: 'Symposium' },
  date: { type: String, default: '' },
  location: { type: String, default: '' },
  district: { type: String, default: '' },
  registrationLink: { type: String, default: '' }
};

// Announcement Schema Definition
const AnnouncementSchema = {
  title: { type: String, required: true },
  content: { type: String, default: '' },
  type: { type: String, enum: ['General', 'Transport', 'Academics', 'Urgent'], default: 'General' },
  date: { type: String, default: '' },
  targetDistrict: { type: String, default: 'All' }
};

// Create Models
const User = createModel('User', UserSchema);
const Course = createModel('Course', CourseSchema);
const Scholarship = createModel('Scholarship', ScholarshipSchema);
const Job = createModel('Job', JobSchema);
const Internship = createModel('Internship', InternshipSchema);
const Event = createModel('Event', EventSchema);
const Announcement = createModel('Announcement', AnnouncementSchema);

module.exports = {
  User,
  Course,
  Scholarship,
  Job,
  Internship,
  Event,
  Announcement
};
