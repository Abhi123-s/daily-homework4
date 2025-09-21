const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Use 127.0.0.1 instead of localhost to avoid DNS issues
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventco_auth';
    
    console.log('Attempting to connect to MongoDB...');
    
    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Reduce timeout to 5 seconds
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4, skip IPv6
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    
    // Provide specific troubleshooting advice
    if (error.name === 'MongooseServerSelectionError') {
      console.log('\n💡 Troubleshooting tips:');
      console.log('1. Make sure MongoDB is installed and running');
      console.log('2. Check if MongoDB service is started');
      console.log('3. Try connecting with: mongodb://127.0.0.1:27017/eventco_auth');
      console.log('4. Or use MongoDB Atlas (cloud) for easier setup');
    }
    
    return false;
  }
};

// Handle MongoDB connection events
mongoose.connection.on('connected', () => {
  console.log('✅ Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.log('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  Mongoose disconnected');
});

// Close connection when app terminates
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Mongoose connection closed through app termination');
  process.exit(0);
});

module.exports = connectDB;