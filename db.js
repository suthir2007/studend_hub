const mongoose = require('mongoose');

const dbConfig = {
  isConnected: false,
  isFallback: false,
  useFallback() {
    this.isConnected = false;
    this.isFallback = true;
    console.warn('⚠️ MongoDB not connected. Activating Local JSON database fallback.');
  }
};

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/student_hub';
    console.log(`⏳ Attempting database connection to: ${mongoUri.replace(/:[^:]+@/, ':****@')}`);
    
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000 // Timeout in 2 seconds to fail fast
    });
    
    dbConfig.isConnected = true;
    dbConfig.isFallback = false;
    console.log(`❇️ MongoDB Connected Successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    dbConfig.useFallback();
  }
};

module.exports = { connectDB, dbConfig };
