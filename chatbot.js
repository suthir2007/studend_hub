const express = require('express');
const router = express.Router();
const { Job, Internship, Scholarship, Course, Event } = require('../models');
const { protect } = require('./authMiddleware');

// FAQs dictionary
const FAQS = [
  { q: 'How do I download my resume?', a: 'Go to the **Resume Builder** tab in the navigation bar, fill in your details, and click the blue **Download PDF** button at the top-right.' },
  { q: 'How do I change between Light and Dark mode?', a: 'Click the **Sun/Moon** icon located on the right side of the navigation bar.' },
  { q: 'Who can access the Admin Dashboard?', a: 'Only accounts with the Admin role can access it. Log in with admin credentials (like `admin@studenthub.com`) to manage listings.' },
  { q: 'How does District-Level Access work?', a: 'Use the **District Selector** dropdown in the top navbar. Changing this filters all displayed Jobs, Internships, Scholarships, and College Events to show only opportunities local to your selected district.' }
];

// @route   POST /api/chatbot
// @desc    Process chatbot message and return smart recommendation/FAQ response
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const query = message.toLowerCase().trim();
    const user = req.user;
    let reply = "";
    let dataSuggested = [];

    // Helper: Format bullet points
    const formatBullets = (title, items) => {
      if (items.length === 0) return `No matches found for ${title}.\n`;
      let text = `Here are the matching **${title}** I found:\n\n`;
      items.forEach(item => {
        const primary = item.title || item.name;
        const secondary = item.company || item.provider || item.organizer || "";
        const detail = item.salary || item.amount || item.stipend || item.price || item.duration || "";
        const location = item.location || item.district || "";
        
        text += `🔹 **${primary}** ${secondary ? `at *${secondary}*` : ''} (${location})\n`;
        if (detail) text += `   *Details:* ${detail}\n`;
        if (item.link || item.registrationLink) {
          text += `   *Link:* [Visit Opportunity](${item.link || item.registrationLink})\n`;
        }
        text += `\n`;
      });
      return text;
    };

    // 1. Check Profile Match Query
    if (query.includes('my profile') || query.includes('recommend for me') || query.includes('recommend based on my skills')) {
      const skills = user.profile?.skills || [];
      const district = user.profile?.district;
      const dept = user.profile?.department;
      
      reply = `Hello **${user.name}**! Based on your profile:\n`;
      if (dept) reply += `🎓 *Department:* ${dept}\n`;
      if (district) reply += `📍 *District:* ${district}\n`;
      if (skills.length > 0) reply += `🛠️ *Skills:* ${skills.join(', ')}\n`;
      reply += `\nHere are some opportunities I recommend:\n\n`;

      // Fetch matching courses
      let matchedCourses = [];
      if (skills.length > 0) {
        const allCourses = await Course.find({});
        matchedCourses = allCourses.filter(c => 
          c.skillsLearned.some(skill => skills.some(s => s.toLowerCase() === skill.toLowerCase()))
        ).slice(0, 2);
      }
      
      // Fetch matching jobs/internships
      let matchedJobs = [];
      const allJobs = await Job.find({});
      if (district) {
        matchedJobs = allJobs.filter(j => j.district === district).slice(0, 2);
      } else {
        matchedJobs = allJobs.slice(0, 2);
      }

      if (matchedCourses.length > 0) {
        reply += formatBullets('Recommended Courses', matchedCourses);
      }
      if (matchedJobs.length > 0) {
        reply += formatBullets('Jobs in your District / Skills', matchedJobs);
      }
      if (matchedCourses.length === 0 && matchedJobs.length === 0) {
        reply += `I couldn't find exact matches. Please update your **Skills** or **District** in your Dashboard to get tailored suggestions!`;
      }
    }
    // 2. Scholarship Queries
    else if (query.includes('scholarship') || query.includes('government') || query.includes('private scholarship')) {
      const scholarships = await Scholarship.find({});
      let filtered = scholarships;
      
      if (query.includes('government')) {
        filtered = scholarships.filter(s => s.type === 'Government');
      } else if (query.includes('private')) {
        filtered = scholarships.filter(s => s.type === 'Private');
      }
      
      reply = formatBullets('Scholarships', filtered.slice(0, 3));
    }
    // 3. Job or Internship Queries
    else if (query.includes('job') || query.includes('internship') || query.includes('hiring') || query.includes('work')) {
      if (query.includes('internship')) {
        const internships = await Internship.find({});
        let filtered = internships;
        if (user.profile?.district && query.includes('near me')) {
          filtered = internships.filter(i => i.district === user.profile.district);
        }
        reply = formatBullets('Internships', filtered.slice(0, 3));
      } else {
        const jobs = await Job.find({});
        let filtered = jobs;
        if (user.profile?.district && query.includes('near me')) {
          filtered = jobs.filter(j => j.district === user.profile.district);
        }
        reply = formatBullets('Jobs', filtered.slice(0, 3));
      }
    }
    // 4. Course Queries
    else if (query.includes('course') || query.includes('study') || query.includes('learn') || query.includes('certification')) {
      const courses = await Course.find({});
      let filtered = courses;
      if (query.includes('free')) {
        filtered = courses.filter(c => c.price === 'Free' || c.type === 'Free');
      }
      reply = formatBullets('Courses', filtered.slice(0, 3));
    }
    // 5. Transport Queries
    else if (query.includes('bus') || query.includes('transport') || query.includes('route')) {
      reply = `🚌 **College Transport Information**\n\n`;
      reply += `Our college operates 5 main bus routes:\n`;
      reply += `1. **B-01 (Tambaram East)** - Departure 07:30 AM (Stops: Chromepet, Pallavaram, Guindy)\n`;
      reply += `2. **B-02 (Koyambedu)** - Departure 07:00 AM (Stops: Vadapalani, Ashok Nagar, Porur)\n`;
      reply += `3. **B-03 (Velachery)** - Departure 07:15 AM (Stops: Medavakkam, Sholinganallur)\n`;
      reply += `4. **B-04 (Avadi)** - Departure 06:45 AM (Stops: Ambattur, Poonamallee)\n`;
      reply += `5. **B-05 (Adyar)** - Departure 07:20 AM (Stops: Thiruvanmiyur, ECR Toll)\n\n`;
      reply += `Type **"bus routes"** on the Transport tab to see real-time updates and driver numbers.`;
    }
    // 6. Events Queries
    else if (query.includes('event') || query.includes('symposium') || query.includes('hackathon') || query.includes('workshop')) {
      const events = await Event.find({});
      reply = formatBullets('Upcoming College Events', events.slice(0, 3));
    }
    // 7. FAQs Check
    else {
      const matchedFAQ = FAQS.find(faq => query.includes(faq.q.toLowerCase()) || faq.q.toLowerCase().split(' ').some(word => word.length > 3 && query.includes(word)));
      if (matchedFAQ) {
        reply = `💡 **FAQ Answer:**\n\n${matchedFAQ.a}`;
      } else {
        // Default welcoming/help response
        reply = `Hello **${user.name}**! I am your AI Assistant. 🎓\n\n`;
        reply += `I can help you with:\n`;
        reply += `• 💻 **Courses** (e.g. *"Show me free courses"*)\n`;
        reply += `• 🎓 **Scholarships** (e.g. *"Find government scholarships"*)\n`;
        reply += `• 💼 **Jobs & Internships** (e.g. *"Recommend internships"*)\n`;
        reply += `• 🚌 **Transport Routes** (e.g. *"What is the Tambaram bus route?"*)\n`;
        reply += `• 📝 **Tailored Recommendations** (e.g. *"Recommend for me"*)\n\n`;
        reply += `Or ask me general questions about the portal. What would you like to explore today?`;
      }
    }

    res.json({ reply });
  } catch (error) {
    console.error('Chatbot API Error:', error);
    res.status(500).json({ message: 'Error processing message' });
  }
});

module.exports = router;
