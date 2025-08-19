const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const Game = require('../models/game.model');
const { auth } = require('../middleware/auth');

// Get user profile
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password -__v')
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    res.json(user);
  } catch (err) {
    console.error('Get user profile error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { username, avatar } = req.body;

    // Check if username is already taken
    if (username) {
      const existingUser = await User.findOne({
        username,
        _id: { $ne: req.user.id },
      });

      if (existingUser) {
        return res.status(400).json({ message: 'Tên người dùng đã tồn tại' });
      }
    }

    const updateData = {};
    if (username) updateData.username = username;
    if (avatar) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateData },
      { new: true },
    ).select('-password -__v');

    res.json(user);
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

// Get user stats
router.get('/:userId/stats', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    // Get games
    const games = await Game.find({
      $or: [
        { 'white.userId': req.params.userId },
        { 'black.userId': req.params.userId },
      ],
    }).sort({ createdAt: -1 });

    // Calculate stats
    const wins = games.filter(
      (game) =>
        (game.winner === 'white' &&
          game.white.userId.toString() === req.params.userId) ||
        (game.winner === 'black' &&
          game.black.userId.toString() === req.params.userId),
    ).length;

    const losses = games.filter(
      (game) =>
        (game.winner === 'white' &&
          game.black.userId.toString() === req.params.userId) ||
        (game.winner === 'black' &&
          game.white.userId.toString() === req.params.userId),
    ).length;

    const draws = games.filter((game) => game.winner === 'draw').length;

    res.json({
      rating: user.rating,
      games: games.length,
      wins,
      losses,
      draws,
      winRate: games.length > 0 ? Math.round((wins / games.length) * 100) : 0,
    });
  } catch (err) {
    console.error('Get user stats error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

// Get user game history
router.get('/:userId/games', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const games = await Game.find({
      $or: [
        { 'white.userId': req.params.userId },
        { 'black.userId': req.params.userId },
      ],
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('white.userId', 'username rating avatar')
      .populate('black.userId', 'username rating avatar')
      .lean();

    const total = await Game.countDocuments({
      $or: [
        { 'white.userId': req.params.userId },
        { 'black.userId': req.params.userId },
      ],
    });

    res.json({
      games,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Get user games error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const leaderboard = await User.find({})
      .sort({ rating: -1 })
      .limit(limit)
      .select('username rating avatar gamesPlayed')
      .lean();

    res.json(leaderboard);
  } catch (err) {
    console.error('Get leaderboard error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

module.exports = router;
