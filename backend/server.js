require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors()); // Allow all origins in dev for --host access
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Database status check middleware
const checkDbConnection = (req, res, next) => {
  if (require('mongoose').connection.readyState !== 1) {
    return res.status(503).json({ 
      message: 'Database connection is offline. Please check your MongoDB Atlas status and network connection.' 
    });
  }
  next();
};

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/listings', checkDbConnection, require('./routes/listings'));
app.use('/api/users', checkDbConnection, require('./routes/users'));
app.use('/api/admin', checkDbConnection, require('./routes/admin'));
app.use('/api/reports', checkDbConnection, require('./routes/reports'));
app.use('/api/messages', checkDbConnection, require('./routes/messages'));
app.use('/api/applications', checkDbConnection, require('./routes/applications'));
app.use('/api/ai', checkDbConnection, require('./routes/ai'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'AcademicEthereal API running' }));

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 AcademicEthereal server running on http://localhost:${PORT}`);
});
