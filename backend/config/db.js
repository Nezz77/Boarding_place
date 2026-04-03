const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // Fail fast after 10s instead of default 30s
      connectTimeoutMS: 10000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    console.warn('⚠️  Server running WITHOUT database. Fix Atlas connection to restore full functionality.');
    // Don't exit — keep server alive so requests return a 500 error instead of hanging
  }
};

module.exports = connectDB;
