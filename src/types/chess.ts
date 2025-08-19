/**
 * Types for Chess Game
 */

// Piece types
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

// Position on the board in algebraic notation (e.g., "e4")
export type Square = string;

// Piece with position
export interface PiecePosition {
  type: PieceType;
  color: PieceColor;
  square: Square;
}

// Move history
export interface Move {
  from: Square;
  to: Square;
  piece: PieceType;
  color: PieceColor;
  captured?: PieceType;
  promotion?: PieceType;
  san: string; // Standard algebraic notation
  flags: string; // Additional move flags
  timestamp?: number;
}

// Game Status
export type GameStatus =
  | 'ongoing'
  | 'check'
  | 'checkmate'
  | 'draw'
  | 'stalemate'
  | 'repetition'
  | 'insufficient';

// Game settings
export interface GameSettings {
  timeControl?: TimeControl;
  enableSound: boolean;
  theme: 'light' | 'dark' | 'wood';
  flipBoard: boolean;
  showValidMoves: boolean;
  showLastMove: boolean;
  showCoordinates: boolean;
  autoQueen: boolean; // Automatically promote to queen
}

// Time control settings
export interface TimeControl {
  initial: number; // Time in seconds
  increment: number; // Increment in seconds
  type: 'bullet' | 'blitz' | 'rapid' | 'classical' | 'custom' | 'unlimited';
}

// Player info
export interface Player {
  id?: string;
  name: string;
  rating?: number;
  isComputer?: boolean;
  computerLevel?: number; // 1-10 for AI difficulty
  color: PieceColor;
  timeLeft?: number; // Time left in seconds
}

// Drag and drop types
export interface DragItem {
  id: string;
  fromPosition: Square;
  type: string;
}

export interface DropResult {
  toPosition: Square;
}

// Game state
export interface GameState {
  pieces: PiecePosition[];
  status: GameStatus;
  currentTurn: PieceColor;
  moveHistory: Move[];
  // Stack of moves available to redo (cleared on any new move)
  redoStack?: Move[];
  selectedSquare: Square | null;
  validMoves: Square[];
  lastMove: { from: Square; to: Square } | null;
  check: boolean;
  players: {
    white: Player;
    black: Player;
  };
  settings: GameSettings;
  pgn?: string; // Portable Game Notation
  fen?: string; // Forsyth-Edwards Notation
}

// Puzzle types
export interface PuzzleData {
  id: string;
  fen: string; // Initial position in FEN
  moves: string[]; // Array of moves in UCI format (e.g., "e2e4")
  rating: number; // Puzzle difficulty rating
  themes: string[]; // Tags like "mate", "fork", etc.
  gameUrl?: string; // URL to the original game
  playerColor: PieceColor; // The player's color in the puzzle
  initialMove?: {
    // The initial move that leads to the puzzle position
    from: string;
    to: string;
    promotion?: string;
  };
}

export interface PuzzleState {
  currentPuzzle: PuzzleData | null;
  moveIndex: number; // Index of the current move in the solution
  status: 'loading' | 'ready' | 'solving' | 'success' | 'failed';
  userMoves: string[]; // List of moves made by the user
  startTime?: number; // When the user started solving
  endTime?: number; // When the user finished solving
  ratingChange?: number; // Rating change after solving
}
