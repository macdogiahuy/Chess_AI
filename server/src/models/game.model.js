const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  white: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ratingBefore: {
      type: Number,
    },
    ratingAfter: {
      type: Number,
    },
  },
  black: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ratingBefore: {
      type: Number,
    },
    ratingAfter: {
      type: Number,
    },
  },
  pgn: {
    type: String,
    required: true,
  },
  result: {
    type: String,
    enum: ['1-0', '0-1', '1/2-1/2', '*'],
    required: true,
  },
  winner: {
    type: String,
    enum: ['white', 'black', 'draw', null],
    default: null,
  },
  timeControl: {
    type: {
      type: String,
      enum: ['bullet', 'blitz', 'rapid', 'classical', 'custom', 'unlimited'],
      default: 'rapid',
    },
    initialTime: {
      type: Number, // in seconds
      default: 600,
    },
    increment: {
      type: Number, // in seconds
      default: 5,
    },
  },
  moves: [
    {
      from: String,
      to: String,
      piece: String,
      color: {
        type: String,
        enum: ['w', 'b'],
      },
      san: String,
      timestamp: Date,
    },
  ],
  chat: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      message: String,
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  endedAt: {
    type: Date,
  },
  terminationReason: {
    type: String,
    enum: [
      'checkmate',
      'stalemate',
      'draw',
      'repetition',
      'insufficient',
      'timeout',
      'resignation',
      'agreement',
      'abandonment',
      null,
    ],
    default: null,
  },
});

module.exports = mongoose.model('Game', gameSchema);
