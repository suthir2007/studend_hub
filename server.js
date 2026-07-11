require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const { connectDB } = require('./config/db');

const app = express();

// 1. Secure HTTP Headers using Helmet (disabling CSP to prevent breaking legacy frontend inline styles/scripts)
app.use(helmet({ contentSecurityPolicy: false }));

// 2. Prevent NoSQL query injection
app.use(mongoSanitize());

// 3. CORS configuration - restrict to specific domains
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:5001', 'http://127.0.0.1:5001', 'http://localhost:5000', 'http://127.0.0.1:5000'];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Rate Limiters
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP, please try again after 15 minutes' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts, please try again after 15 minutes' }
});

// Apply rate limiting
app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Serve static assets from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Connect to Database
connectDB().then(() => {
  // Initialize automatic database seeding if database is empty
  try {
    const seed = require('./seed');
    seed.seedAll();
  } catch (e) {
    console.error('Seeding during boot failed:', e.message);
  }
});

// Import Router Modules
const authRouter = require('./routes/auth');
const opportunitiesRouter = require('./routes/opportunities');
const coursesRouter = require('./routes/courses');
const transportRouter = require('./routes/transport');
const eventsRouter = require('./routes/events');
const adminRouter = require('./routes/admin');
const chatbotRouter = require('./routes/chatbot');

// Register API Routes
app.use('/api/auth', authRouter);
app.use('/api/opportunities', opportunitiesRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/transport', transportRouter);
app.use('/api/events', eventsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/chatbot', chatbotRouter);

// SPA Router Fallback - redirect all non-API paths to index.html
app.get('*', (req, res) => {
  // If it's an API call that wasn't matched, return 404
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({ message: `API Endpoint ${req.originalUrl} not found` });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Port Configuration
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Student Hub server running in ${process.env.NODE_ENV || 'production'} mode on port ${PORT}`);
  console.log(`🔗 Access locally at: http://localhost:${PORT}`);
});
