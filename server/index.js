const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const { connectDB, getDatabaseStatus } = require('./config/db');
const { seedDatabase } = require('./seeds/seedData');

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const weddingRoutes = require('./routes/weddingRoutes');
const ritualRoutes = require('./routes/ritualRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const guestRoutes = require('./routes/guestRoutes');
const timelineRoutes = require('./routes/timelineRoutes');
const destinationRoutes = require('./routes/destinationRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const adminRoutes = require('./routes/adminRoutes');
const aiRoutes = require('./routes/aiRoutes');
const conciergeRoutes = require('./routes/conciergeRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
      callback(null, true);
    } else {
      callback(null, true); // Permissive for local college demo environments
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request Logging in Development
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.originalUrl.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// Health & System Info Route
app.get('/api/health', (req, res) => {
  const dbStatus = getDatabaseStatus();
  res.json({
    status: 'ONLINE',
    project: 'Heritage & Harmony Backend',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    modules: [
      'Authentication (JWT & Bcrypt)',
      'Wedding Profile CRUD',
      'Rituals Knowledge & Fusion Plan',
      'Vendors (8 Categories & Recommendations)',
      'Budget & Line-Item Ledger',
      'Guest Management & Public RSVP',
      'Timeline & Auto-Schedule Generator',
      'Destinations Catalog',
      'Enquiries & Consultations',
      'Admin Dashboard & Statistics',
      '6 Cognitive Heritage AI Systems',
      'AI Concierge Rule-Based Chatbot'
    ]
  });
});

// Mount API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/wedding', weddingRoutes);
app.use('/api/rituals', ritualRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/concierge', conciergeRoutes);

// 404 Route Catch (Express 5 compatible)
app.use((req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({ success: false, message: `Endpoint not found: ${req.method} ${req.originalUrl}` });
  }
  next();
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[UNHANDLED ERROR]', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error occurred.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start Server and Initialize Database
async function startServer() {
  try {
    await connectDB();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log('───────────────────────────────────────────────────────');
      console.log(`✦ HERITAGE & HARMONY BACKEND LIVE ON PORT ${PORT}`);
      console.log(`✦ Base URL: http://localhost:${PORT}`);
      console.log(`✦ Health:   http://localhost:${PORT}/api/health`);
      console.log('───────────────────────────────────────────────────────');
    });
  } catch (error) {
    console.error('Failed to launch server:', error);
    process.exit(1);
  }
}

// Only auto-start if run directly
if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
