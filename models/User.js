/**
 * User Model
 * Handles user data for Farmers, Consumers, and Admin
 * Includes GeoJSON location for geospatial queries
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// GeoJSON Point schema for location data
const pointSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Point'],
    default: 'Point',
  },
  coordinates: {
    type: [Number], // [longitude, latitude]
    default: [0, 0],
  },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password in queries by default
    },
    role: {
      type: String,
      enum: ['farmer', 'consumer', 'admin'],
      default: 'consumer',
    },
    languagePreference: {
      type: String,
      enum: ['en', 'ta'],
      default: 'en',
    },
    location: {
      type: pointSchema,
      index: '2dsphere', // Enable geospatial queries
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },
    profileImage: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    isApproved: {
      type: Boolean,
      default: function() {
        // Farmers need approval, consumers are auto-approved
        return this.role !== 'farmer';
      },
    },
    // Farmer specific fields
    farmName: {
      type: String,
      trim: true,
    },
    farmDescription: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Index for faster queries (removed duplicates - email already has unique: true)
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1, isBlocked: 1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function () {
  // Only hash password if it's modified or new
  if (!this.isModified('password')) {
    return;
  }

  // Generate salt and hash password
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password for login
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to return user object without sensitive data
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.__v;
  return user;
};

// Static method to find users by location (within radius)
userSchema.statics.findNearby = function (coordinates, maxDistance = 10000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates, // [lng, lat]
        },
        $maxDistance: maxDistance, // in meters
      },
    },
    role: 'farmer',
    isActive: true,
    isBlocked: false,
  });
};

const User = mongoose.model('User', userSchema);

module.exports = User;
