const express = require('express');
const router = express.Router();
const Game = require('../models/game.model');
const User = require('../models/user.model');
const { auth } = require('../middleware/auth');
const { calculateEloChange } = require('../utils/eloCalculator');

// Create a new game record
router.post('/', auth, async (req, res) => {
  try {
    const { whiteId, blackId, pgn, result, timeControl } = req.body;

    // Validate that the game involves the authenticated user
    if (req.user.id !== whiteId && req.user.id !== blackId) {
      return res
        .status(403)
        .json({ message: 'Không có quyền tạo ván đấu này' });
    }

    // Create game
    const game = new Game({
      white: { userId: whiteId },
      black: { userId: blackId },
      pgn,
      result,
      timeControl,
      createdAt: new Date(),
    });

    // Determine winner
    if (result === '1-0') {
      game.winner = 'white';
    } else if (result === '0-1') {
      game.winner = 'black';
    } else {
      game.winner = 'draw';
    }

    // Save game
    await game.save();

    // Update player ratings if both are registered users (not AI or guest)
    if (
      whiteId &&
      blackId &&
      whiteId !== 'ai' &&
      blackId !== 'ai' &&
      whiteId !== 'guest' &&
      blackId !== 'guest'
    ) {
      const whitePlayer = await User.findById(whiteId);
      const blackPlayer = await User.findById(blackId);

      if (whitePlayer && blackPlayer) {
        const { whiteNewRating, blackNewRating } = calculateEloChange(
          whitePlayer.rating,
          blackPlayer.rating,
          game.winner,
        );

        // Update white player
        await User.findByIdAndUpdate(whiteId, {
          $set: { rating: whiteNewRating },
          $inc: { gamesPlayed: 1 },
        });

        // Update black player
        await User.findByIdAndUpdate(blackId, {
          $set: { rating: blackNewRating },
          $inc: { gamesPlayed: 1 },
        });

        // Update game with final ratings
        game.white.ratingAfter = whiteNewRating;
        game.black.ratingAfter = blackNewRating;
        game.white.ratingBefore = whitePlayer.rating;
        game.black.ratingBefore = blackPlayer.rating;
        await game.save();
      }
    }

    res.status(201).json(game);
  } catch (err) {
    console.error('Create game error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

// Get a specific game
router.get('/:gameId', async (req, res) => {
  try {
    const game = await Game.findById(req.params.gameId)
      .populate('white.userId', 'username rating avatar')
      .populate('black.userId', 'username rating avatar');

    if (!game) {
      return res.status(404).json({ message: 'Không tìm thấy ván đấu' });
    }

    res.json(game);
  } catch (err) {
    console.error('Get game error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

// Get recent games
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const games = await Game.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('white.userId', 'username rating avatar')
      .populate('black.userId', 'username rating avatar');

    const total = await Game.countDocuments();

    res.json({
      games,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Get recent games error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

// Get user games in progress (for reconnection)
router.get('/active/me', auth, async (req, res) => {
  try {
    // This is a placeholder for the active games feature
    // In a real implementation, this would query a separate active games collection or cache
    res.json([]);
  } catch (err) {
    console.error('Get active games error:', err);
    res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
  }
});

module.exports = router;
