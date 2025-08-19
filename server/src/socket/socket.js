const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');

// Games in memory (in production, use Redis or database)
const activeGames = new Map();

const setupSocketIO = (server) => {
  const io = socketIo(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Socket.IO middleware for authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'chesssecret123',
      );
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.id}`);

    // Join a game room
    socket.on('joinGame', (gameId) => {
      socket.join(gameId);

      if (!activeGames.has(gameId)) {
        activeGames.set(gameId, {
          id: gameId,
          players: {},
          spectators: [],
          gameState: null,
          moves: [],
        });
      }

      const game = activeGames.get(gameId);

      // Add player to the game
      if (Object.keys(game.players).length < 2) {
        const color =
          Object.keys(game.players).length === 0 ? 'white' : 'black';
        game.players[socket.user.id] = {
          id: socket.user.id,
          username: socket.user.username,
          color,
        };
        socket.emit('gameJoined', { color, gameState: game.gameState });
      } else {
        // Add as spectator
        game.spectators.push(socket.user.id);
        socket.emit('spectating', { gameState: game.gameState });
      }

      // Notify everyone in the room
      io.to(gameId).emit('playerUpdate', {
        players: game.players,
        spectators: game.spectators.length,
      });
    });

    // Make a move
    socket.on('makeMove', ({ gameId, move }) => {
      if (!activeGames.has(gameId)) return;

      const game = activeGames.get(gameId);
      const player = game.players[socket.user.id];

      if (!player) return; // Not a player in this game

      // Add move to history
      game.moves.push({
        from: move.from,
        to: move.to,
        piece: move.piece,
        promotion: move.promotion,
        player: socket.user.id,
        timestamp: Date.now(),
      });

      // Update game state
      game.gameState = move.newPosition;

      // Broadcast move to everyone in the room
      io.to(gameId).emit('moveMade', {
        move,
        player: player.username,
        gameState: game.gameState,
      });
    });

    // Chat message
    socket.on('sendMessage', ({ gameId, message }) => {
      io.to(gameId).emit('message', {
        sender: socket.user.username,
        text: message,
        timestamp: Date.now(),
      });
    });

    // Game over
    socket.on('gameOver', ({ gameId, result }) => {
      if (!activeGames.has(gameId)) return;

      const game = activeGames.get(gameId);
      game.result = result;

      io.to(gameId).emit('gameEnded', { result });

      // In a real app, you would save the game to the database here
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.id}`);

      // Remove player from active games
      activeGames.forEach((game, gameId) => {
        if (game.players[socket.user.id]) {
          delete game.players[socket.user.id];

          // Notify other players
          io.to(gameId).emit('playerLeft', {
            playerId: socket.user.id,
            players: game.players,
          });

          // If no players left, clean up the game
          if (Object.keys(game.players).length === 0) {
            activeGames.delete(gameId);
          }
        }

        // Remove from spectators
        if (game.spectators.includes(socket.user.id)) {
          game.spectators = game.spectators.filter(
            (id) => id !== socket.user.id,
          );
          io.to(gameId).emit('spectatorUpdate', {
            count: game.spectators.length,
          });
        }
      });
    });
  });

  return io;
};

module.exports = { setupSocketIO };
