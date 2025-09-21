const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// In-memory fallback for when MongoDB is not available
const inMemoryUsers = new Map();

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Static method with fallback
userSchema.statics.findOneWithFallback = async function(query) {
  try {
    // Try MongoDB first
    return await this.findOne(query);
  } catch (error) {
    // Fallback to in-memory storage if MongoDB is not available
    if (error.name === 'MongooseServerSelectionError' || error.name === 'MongoNetworkError') {
      console.log('Using in-memory fallback for user lookup');
      const email = query.email;
      if (email && inMemoryUsers.has(email)) {
        return { email, password: inMemoryUsers.get(email) };
      }
      return null;
    }
    throw error;
  }
};

// Save with fallback
userSchema.statics.saveWithFallback = async function(userData) {
  try {
    // Try MongoDB first
    const user = new this(userData);
    return await user.save();
  } catch (error) {
    // Fallback to in-memory storage if MongoDB is not available
    if (error.name === 'MongooseServerSelectionError' || error.name === 'MongoNetworkError') {
      console.log('Using in-memory fallback for user save');
      const { email, password } = userData;
      inMemoryUsers.set(email, password);
      return { email, password };
    }
    throw error;
  }
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);