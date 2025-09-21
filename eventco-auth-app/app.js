const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const MongoStore = require('connect-mongo');
const path = require('path');
require('dotenv').config();

// Route imports
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');

// Initialize app
const app = express();

// Connect to database
const connectDB = require('./config/database');
let dbConnected = false;

// View engine configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Database connection middleware
app.use(async (req, res, next) => {
  if (!dbConnected) {
    dbConnected = await connectDB();
  }
  
  if (!dbConnected) {
    // Skip database-dependent routes if not connected
    if (req.path.startsWith('/auth') && req.method === 'POST') {
      return res.status(503).render('db-error', {
        message: 'Database is not available. Please try again later.'
      });
    }
  }
  
  res.locals.dbConnected = dbConnected;
  res.locals.mongoose = mongoose;
  next();
});

// Session configuration - only if database is connected
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  store: dbConnected ? MongoStore.create({
    mongoUrl: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventco_auth'
  }) : null, // Fallback to memory store if DB not connected
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 24 hours
}));

// Routes
app.use('/', indexRoutes);
app.use('/auth', authRoutes);

// Error handling
app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { message: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the app`);
});