const bcrypt = require('bcryptjs');
const { User, Course, Scholarship, Job, Internship, Event, Announcement } = require('./models');

const seedAll = async () => {
  try {
    // 1. Seed Admin & Student Users
    const usersCount = await User.countDocuments({});
    if (usersCount === 0) {
      console.log('🌱 Seeding default users...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      const hashedStudentPassword = await bcrypt.hash('student123', salt);

      // Admin Account
      await User.create({
        name: 'Administrator',
        email: 'admin@studenthub.com',
        password: hashedPassword,
        role: 'admin',
        profile: {
          department: 'Administration',
          yearOfStudy: 'Staff',
          skills: ['Management', 'Coordination'],
          district: 'Chennai',
          bio: 'Student Hub Central Administrator',
          phone: '+91 99999 88888'
        }
      });

      // Student Account
      await User.create({
        name: 'Siddharth Vasanth',
        email: 'student@studenthub.com',
        password: hashedStudentPassword,
        role: 'student',
        profile: {
          department: 'Computer Science & Engineering',
          yearOfStudy: '3rd Year',
          skills: ['JavaScript', 'HTML5', 'CSS3', 'React'],
          district: 'Chennai',
          bio: 'Tech enthusiast studying computer science and building web apps.',
          phone: '+91 98765 43210'
        },
        bookmarks: { jobs: [], internships: [], scholarships: [], courses: [] },
        applications: [],
        notifications: [
          {
            title: 'Welcome Siddharth!',
            message: 'Your profile has been created successfully. Welcome to the Student Hub.',
            type: 'General',
            read: false,
            createdAt: new Date()
          }
        ]
      });

      console.log('✅ Seeded admin@studenthub.com (admin123) and student@studenthub.com (student123).');
    }

    // 2. Seed Courses
    const coursesCount = await Course.countDocuments({});
    if (coursesCount === 0) {
      console.log('🌱 Seeding courses...');
      await Course.create([
        {
          title: 'Full Stack JavaScript Development',
          provider: 'Udemy',
          description: 'Learn modern web development using HTML, CSS, JavaScript, Node.js, Express, and MongoDB.',
          type: 'Certification',
          duration: '42 hours',
          price: '₹499',
          skillsLearned: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express', 'MongoDB'],
          rating: 4.8,
          imageUrl: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&auto=format&fit=crop&q=60'
        },
        {
          title: 'Introduction to Python Programming',
          provider: 'Google Career Certificates',
          description: 'Master the basics of Python, data structures, and object-oriented programming concepts.',
          type: 'Free',
          duration: '18 hours',
          price: 'Free',
          skillsLearned: ['Python', 'Algorithm Design', 'Coding Logic'],
          rating: 4.7,
          imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=60'
        },
        {
          title: 'UI/UX Design Masterclass',
          provider: 'Coursera',
          description: 'Learn Figma, wireframing, prototyping, user research, and interface design principles.',
          type: 'Skill Development',
          duration: '30 hours',
          price: '₹1499',
          skillsLearned: ['Figma', 'Wireframing', 'UI/UX Design', 'Prototyping'],
          rating: 4.6,
          imageUrl: 'https://images.unsplash.com/photo-1561070791-26c113006238?w=600&auto=format&fit=crop&q=60'
        },
        {
          title: 'Data Science & Machine Learning Bootcamp',
          provider: 'Kaggle Academy',
          description: 'Understand linear models, classifiers, data analysis with Pandas, and model training.',
          type: 'Certification',
          duration: '54 hours',
          price: '₹899',
          skillsLearned: ['Python', 'Pandas', 'Machine Learning', 'Data Analysis'],
          rating: 4.9,
          imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60'
        }
      ]);
      console.log('✅ Seeded courses successfully.');
    }

    // 3. Seed Scholarships
    const scholarshipsCount = await Scholarship.countDocuments({});
    if (scholarshipsCount === 0) {
      console.log('🌱 Seeding scholarships...');
      await Scholarship.create([
        {
          title: 'State Merit Post-Matric Scholarship',
          provider: 'Government of Tamil Nadu',
          description: 'Financial assistance for backward, most backward, and minority students pursuing higher education.',
          amount: '₹15,000 / year',
          deadline: '31st Dec 2026',
          eligibility: 'Annual income below 2.5 Lakhs, 75%+ GPA in current semester',
          type: 'Government',
          district: 'Chennai',
          link: 'https://www.scholarships.gov.in'
        },
        {
          title: 'National Talent Search Scholarship (NTSS)',
          provider: 'Ministry of Education, Government of India',
          description: 'Central scholarship supporting undergraduate and postgraduate educational fees for talented students.',
          amount: '₹24,000 / year',
          deadline: '15th Nov 2026',
          eligibility: 'Cleared national talent exam, open for all districts',
          type: 'Government',
          district: 'All',
          link: 'https://www.scholarships.gov.in'
        },
        {
          title: 'Reliance Foundation Undergrad Scholarship',
          provider: 'Reliance Foundation',
          description: 'A prestigious merit-cum-means scholarship aiming to support undergraduate study fields in India.',
          amount: '₹2,00,000 total',
          deadline: '30th Oct 2026',
          eligibility: 'Enrollment in full-time UG course, household income < 15 Lakhs',
          type: 'Private',
          district: 'Coimbatore',
          link: 'https://www.reliancefoundation.org'
        },
        {
          title: 'Adobe Women-in-Technology Scholarship',
          provider: 'Adobe India',
          description: 'Empowering female computer science students to excel and pursue technical careers.',
          amount: '₹1,50,000 + Internship opportunity',
          deadline: '20th Sep 2026',
          eligibility: 'Female students enrolled in 3rd/4th year B.E./B.Tech CSE/IT',
          type: 'Private',
          district: 'All',
          link: 'https://www.adobe.com/careers'
        }
      ]);
      console.log('✅ Seeded scholarships successfully.');
    }

    // 4. Seed Jobs
    const jobsCount = await Job.countDocuments({});
    if (jobsCount === 0) {
      console.log('🌱 Seeding jobs...');
      await Job.create([
        {
          title: 'Junior Web Developer',
          company: 'Zoho Corporation',
          description: 'Looking for a passionate junior developer to join our core applications group. Key responsibilities include fixing bugs and writing clean JavaScript code.',
          type: 'Full-time',
          district: 'Chennai',
          location: 'Estancia IT Park, Chennai',
          salary: '₹6,50,000 / annum',
          skillsRequired: ['HTML5', 'CSS3', 'JavaScript', 'React'],
          link: 'https://www.zoho.com/careers'
        },
        {
          title: 'Python Analyst (Placements)',
          company: 'Cognizant Technology Solutions',
          description: 'Entry-level analyst position. Excellent opportunity for college graduates. Training will be provided in advanced python scripting.',
          type: 'Campus Placement',
          district: 'Coimbatore',
          location: 'CHIL IT Park, Coimbatore',
          salary: '₹4,20,000 / annum',
          skillsRequired: ['Python', 'SQL', 'Coding Logic'],
          link: 'https://careers.cognizant.com'
        },
        {
          title: 'Junior QA Engineer',
          company: 'Freshworks Inc.',
          description: 'Review product designs, write test scenarios, and execute system level integration tests.',
          type: 'Full-time',
          district: 'Madurai',
          location: 'Madurai Office / Hybrid',
          salary: '₹5,50,000 / annum',
          skillsRequired: ['Manual Testing', 'JavaScript', 'Selenium'],
          link: 'https://www.freshworks.com/careers'
        },
        {
          title: 'Part-Time Web Coordinator',
          company: 'Apex Digital Agency',
          description: 'Manage website content edits and update portal layouts. Flexible working hours suited for college students.',
          type: 'Part-time',
          district: 'Salem',
          location: 'Salem Hub Office',
          salary: '₹12,000 / month',
          skillsRequired: ['HTML5', 'CSS3', 'WordPress'],
          link: 'https://www.apexagency.com'
        }
      ]);
      console.log('✅ Seeded jobs successfully.');
    }

    // 5. Seed Internships
    const internshipsCount = await Internship.countDocuments({});
    if (internshipsCount === 0) {
      console.log('🌱 Seeding internships...');
      await Internship.create([
        {
          title: 'UI/UX Design Intern',
          company: 'Intellect Design Arena',
          description: 'Assist product design leads in wireframing user interfaces, styling mockups, and reviewing student accessibility.',
          duration: '6 Months',
          stipend: '₹18,000 / month',
          district: 'Chennai',
          location: 'Siruseri SIPCOT, Chennai',
          skillsRequired: ['Figma', 'UI/UX Design', 'Wireframing'],
          link: 'https://www.intellectdesign.com/careers'
        },
        {
          title: 'Software Development Intern',
          company: 'Bosch Engineering',
          description: 'Work alongside firmware engineers coding IoT hardware and writing node interfaces.',
          duration: '3 Months',
          stipend: '₹22,000 / month',
          district: 'Coimbatore',
          location: 'Keeranatham, Coimbatore',
          skillsRequired: ['C++', 'Python', 'IoT'],
          link: 'https://www.bosch.in/careers'
        },
        {
          title: 'Social Media Marketing Intern',
          company: 'Erode Tech Hub',
          description: 'Run campaigns, track user engagement metrics, and draft promotional graphics for training portals.',
          duration: '3 Months',
          stipend: '₹8,000 / month',
          district: 'Erode',
          location: 'Perundurai Road, Erode',
          skillsRequired: ['Digital Marketing', 'Canva', 'SEO'],
          link: 'https://www.erodetechhub.com'
        }
      ]);
      console.log('✅ Seeded internships successfully.');
    }

    // 6. Seed Events
    const eventsCount = await Event.countDocuments({});
    if (eventsCount === 0) {
      console.log('🌱 Seeding events...');
      await Event.create([
        {
          title: 'National HackFest 2026',
          organizer: 'Department of Computer Science',
          description: 'A 24-hour hackathon where university students build scalable tools addressing societal challenges in education, healthcare, and transport.',
          type: 'Hackathon',
          date: '18th Aug 2026',
          location: 'College Main Auditorium',
          district: 'Chennai',
          registrationLink: 'https://hackfest.studenthub.com'
        },
        {
          title: 'Artificial Intelligence Workshop',
          organizer: 'IEEE Student Chapter',
          description: 'Hands-on training session covering regression models, deep learning nets, and deployment using Google Cloud tools.',
          type: 'Workshop',
          date: '25th Aug 2026',
          location: 'IT Lab Annex Room B',
          district: 'Coimbatore',
          registrationLink: 'https://ieee-ai.studenthub.com'
        },
        {
          title: 'Annual Cultural Fest - Tarang 26',
          organizer: 'Fine Arts Club',
          description: 'Enjoy music battles, dance face-offs, stage acts, and food stalls from across the state districts.',
          type: 'Cultural',
          date: '10th Sep 2026',
          location: 'Main Playground Grounds',
          district: 'Chennai',
          registrationLink: 'https://tarang.studenthub.com'
        }
      ]);
      console.log('✅ Seeded events successfully.');
    }

    // 7. Seed Announcements
    const announcementsCount = await Announcement.countDocuments({});
    if (announcementsCount === 0) {
      console.log('🌱 Seeding announcements...');
      await Announcement.create([
        {
          title: 'Semester Fee Payment Deadline Extended',
          content: 'The deadline for paying the academic year fees has been extended to 31st July 2026 without any fine charges. Please complete payment via the online student portal.',
          type: 'Academics',
          date: new Date().toLocaleDateString(),
          targetDistrict: 'All'
        },
        {
          title: 'Bus Route B-02 (Koyambedu) Delayed Today',
          content: 'Due to severe traffic bottlenecks near Vadapalani junction, Route B-02 is running approximately 15 minutes behind schedule. Student pickup times will be pushed accordingly.',
          type: 'Transport',
          date: new Date().toLocaleDateString(),
          targetDistrict: 'Chennai'
        },
        {
          title: 'Free Placement Training Registration',
          content: 'Special aptitude training and mock interview bootcamps will begin next week for third-year students. Register on your dashboard application section before Thursday.',
          type: 'General',
          date: new Date().toLocaleDateString(),
          targetDistrict: 'All'
        }
      ]);
      console.log('✅ Seeded announcements successfully.');
    }

  } catch (error) {
    console.error('❌ Database Seeding Failed:', error.message);
  }
};

module.exports = { seedAll };

// Support direct command execution
if (require.main === module) {
  require('dotenv').config();
  const { connectDB } = require('./config/db');
  connectDB().then(() => {
    seedAll().then(() => {
      console.log('🌱 Seeding complete! Exiting...');
      process.exit(0);
    });
  });
}
