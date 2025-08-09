import { Chess } from 'chess.js';

// Create a chess instance to handle game logic
export const chess = new Chess();

/**
 * Interface for piece positions
 */
export interface PiecePosition {
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k'; // pawn, knight, bishop, rook, queen, king
  color: 'w' | 'b'; // white, black
  square: string; // e.g., 'a1', 'e4'
}

/**
 * Get all pieces with their current positions
 * @returns Array of pieces with positions
 */
export const getPieces = (): PiecePosition[] => {
  const squares = chess.board().flat().filter(Boolean) as any[];
  return squares.map((square) => ({
    type: square.type,
    color: square.color,
    square: square.square,
  }));
};

/**
 * Check if a move is valid according to chess rules
 * @param from Starting position (e.g., 'e2')
 * @param to Ending position (e.g., 'e4')
 * @returns Boolean indicating if the move is valid
 */
export const isValidMove = (from: string, to: string): boolean => {
  try {
    // Check if the move is legal according to chess rules
    const move = chess.move({
      from,
      to,
      promotion: 'q', // Always promote to queen for simplicity
    });

    // If move is valid, undo it to keep the board state unchanged
    if (move) {
      chess.undo();
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
};

/**
 * Make a move on the board
 * @param from Starting position (e.g., 'e2')
 * @param to Ending position (e.g., 'e4')
 * @returns The move object or null if invalid
 */
export const makeMove = (from: string, to: string) => {
  try {
    return chess.move({
      from,
      to,
      promotion: 'q', // Always promote to queen for simplicity
    });
  } catch (e) {
    return null;
  }
};

/**
 * Get valid moves for a piece at a specific position
 * @param position Position of the piece (e.g., 'e2')
 * @returns Array of valid destination squares
 */
export const getValidMoves = (position: string): string[] => {
  const moves = chess.moves({
    square: position as any,
    verbose: true,
  }) as any[];

  return moves.map((move) => move.to);
};

/**
 * Get the current player's turn
 * @returns 'w' for white, 'b' for black
 */
export const getCurrentTurn = (): 'w' | 'b' => {
  return chess.turn();
};

/**
 * Check if the game is over
 * @returns Boolean indicating if the game is over
 */
export const isGameOver = (): boolean => {
  return chess.isGameOver();
};

/**
 * Get the game status
 * @returns Status string (checkmate, stalemate, etc.)
 */
export const getGameStatus = (): string => {
  if (chess.isCheckmate()) return 'Checkmate';
  if (chess.isDraw()) return 'Draw';
  if (chess.isStalemate()) return 'Stalemate';
  if (chess.isThreefoldRepetition()) return 'Draw by repetition';
  if (chess.isInsufficientMaterial()) return 'Draw by insufficient material';
  if (chess.isCheck()) return 'Check';
  return 'Ongoing';
};

/**
 * Reset the game to the starting position
 */
export const resetGame = (): void => {
  chess.reset();
};

/**
 * Convert algebraic notation to board coordinates
 * @param square Algebraic notation (e.g., 'e4')
 * @returns Coordinates as [row, col] (0-indexed)
 */
export const squareToCoords = (square: string): [number, number] => {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = 8 - parseInt(square.charAt(1));
  return [rank, file];
};

/**
 * Convert board coordinates to algebraic notation
 * @param row Row index (0-indexed)
 * @param col Column index (0-indexed)
 * @returns Square in algebraic notation (e.g., 'e4')
 */
export const coordsToSquare = (row: number, col: number): string => {
  const file = String.fromCharCode('a'.charCodeAt(0) + col);
  const rank = 8 - row;
  return `${file}${rank}`;
};
