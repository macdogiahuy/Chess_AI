const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  avatar: {
    type: String,
    default: 'default-avatar.png',
  },
  rating: {
    type: Number,
    default: 1200,
  },
  gamesPlayed: {
    type: Number,
    default: 0,
  },
  wins: {
    type: Number,
    default: 0,
  },
  losses: {
    type: Number,
    default: 0,
  },
  draws: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: {
    type: Date,
    default: null,
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'wood'],
      default: 'light',
    },
    soundEnabled: {
      type: Boolean,
      default: true,
    },
    showCoordinates: {
      type: Boolean,
      default: true,
    },
    animationsEnabled: {
      type: Boolean,
      default: true,
    },
    autoQueen: {
      type: Boolean,
      default: true,
    },
  },
  isOAuth: {
    type: Boolean,
    default: false,
  },
  oauthProvider: {
    type: String,
    enum: ['google', 'facebook', null],
    default: null,
  },
});

module.exports = mongoose.model('User', userSchema);
