const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const { connectDB } = require('./config/database');
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const roomRoutes = require('./routes/rooms');
const reportRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// CORS configuration with detailed logging
const corsOptions = {
  origin: [process.env.FRONTEND_URL, 'http://localhost:4028'], // Allow configured frontend URL
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Access-Control-Allow-Origin'],
  exposedHeaders: ['Content-Length', 'Content-Type', 'Authorization']
};

// Log CORS configuration
console.log('CORS configuration:', corsOptions);

// Add CORS middleware with logging
app.use((req, res, next) => {
  console.log(`CORS Request: ${req.method} ${req.url}`);
  console.log('Request headers:', req.headers);
  next();
});

app.use(cors(corsOptions));

// Log responses after CORS handling
app.use((req, res, next) => {
  const originalSend = res.send;
  res.send = function(body) {
    console.log(`Response for ${req.method} ${req.url} - Status: ${res.statusCode}`);
    console.log('Response headers:', res.getHeaders());
    return originalSend.call(this, body);
  };
  next();
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Logging
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookie parser middleware
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/reports', reportRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Database connection and server start
const startServer = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully');
    
    // Create default admin if it doesn't exist
    const Admin = require('./models/Admin');
    const adminExists = await Admin.findOne({ username: 'admin' });
    
    if (!adminExists) {
      console.log('Creating default admin user...');
      try {
        const admin = new Admin({
          username: 'admin',
          email: 'admin@hostelmanager.com',
          password: 'admin123', // Will be hashed by the pre-save hook
          full_name: 'System Administrator',
          role: 'super_admin',
          is_active: true
        });
        
        await admin.save();
        console.log('Default admin created successfully');
      } catch (error) {
        console.error('Error creating default admin:', error);
      }
    } else {
      console.log('Default admin already exists');
    }
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
