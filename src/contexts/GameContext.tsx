import { Chess } from 'chess.js';
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useReducer,
} from 'react';
import {
  GameState,
  GameStatus,
  Move,
  PieceColor,
  PiecePosition,
  Player,
  Square,
} from '../types/chess';

// Initial state for the game
const initialState: GameState = {
  pieces: [],
  status: 'ongoing',
  currentTurn: 'w',
  moveHistory: [],
  redoStack: [],
  selectedSquare: null,
  validMoves: [],
  lastMove: null,
  check: false,
  players: {
    white: { name: 'Player 1', color: 'w' },
    black: { name: 'Player 2', color: 'b' },
  },
  settings: {
    enableSound: true,
    theme: 'light',
    flipBoard: false,
    showValidMoves: true,
    showLastMove: true,
    showCoordinates: true,
    autoQueen: true,
  },
};

// Action types
type GameAction =
  | { type: 'SELECT_SQUARE'; payload: Square | null }
  | { type: 'SET_VALID_MOVES'; payload: Square[] }
  | {
      type: 'MAKE_MOVE';
      payload: { from: Square; to: Square; moveDetails?: Move };
    }
  | { type: 'UPDATE_PIECES'; payload: PiecePosition[] }
  | {
      type: 'UPDATE_GAME_STATUS';
      payload: { status: GameStatus; check: boolean };
    }
  | { type: 'UPDATE_CURRENT_TURN'; payload: PieceColor }
  | { type: 'RESET_GAME' }
  | { type: 'UNDO_MOVE' }
  | { type: 'REDO_MOVE' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<GameState['settings']> }
  | {
      type: 'UPDATE_PLAYER';
      payload: { color: PieceColor; player: Partial<Player> };
    };

// Game reducer function
function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SELECT_SQUARE':
      return {
        ...state,
        selectedSquare: action.payload,
      };
    case 'SET_VALID_MOVES':
      return {
        ...state,
        validMoves: action.payload,
      };
    case 'MAKE_MOVE':
      return {
        ...state,
        selectedSquare: null,
        validMoves: [],
        lastMove: {
          from: action.payload.from,
          to: action.payload.to,
        },
        moveHistory: action.payload.moveDetails
          ? [...state.moveHistory, action.payload.moveDetails]
          : state.moveHistory,
        // clear redo stack on any new move
        redoStack: [],
      };
    case 'UPDATE_PIECES':
      return {
        ...state,
        pieces: action.payload,
      };
    case 'UPDATE_GAME_STATUS':
      return {
        ...state,
        status: action.payload.status,
        check: action.payload.check,
      };
    case 'UPDATE_CURRENT_TURN':
      return {
        ...state,
        currentTurn: action.payload,
      };
    case 'RESET_GAME':
      return {
        ...initialState,
        settings: state.settings, // Preserve user settings
      };
    case 'UNDO_MOVE':
      if (state.moveHistory.length === 0) return state;
      return {
        ...state,
        moveHistory: state.moveHistory.slice(0, -1),
        redoStack: [state.moveHistory[state.moveHistory.length - 1], ...(state.redoStack || [])],
        lastMove:
          state.moveHistory.length > 1
            ? {
                from: state.moveHistory[state.moveHistory.length - 2].from,
                to: state.moveHistory[state.moveHistory.length - 2].to,
              }
            : null,
      };
    case 'REDO_MOVE':
      if (!state.redoStack || state.redoStack.length === 0) return state;
      return {
        ...state,
        moveHistory: [...state.moveHistory, state.redoStack[0]],
        redoStack: state.redoStack.slice(1),
        lastMove: {
          from: state.redoStack[0].from,
          to: state.redoStack[0].to,
        },
      };
    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload,
        },
      };
    case 'UPDATE_PLAYER':
      return {
        ...state,
        players: {
          ...state.players,
          [action.payload.color === 'w' ? 'white' : 'black']: {
            ...state.players[action.payload.color === 'w' ? 'white' : 'black'],
            ...action.payload.player,
          },
        },
      };
    default:
      return state;
  }
}

// Create the context
export const GameContext = createContext<
  | {
      state: GameState;
      dispatch: React.Dispatch<GameAction>;
      chess: Chess; // Expose chess instance for direct operations
      undoMove: () => boolean;
      redoMove: () => boolean;
      resetGame: () => void;
    }
  | undefined
>(undefined);

// Context provider component
export const GameProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const chessInstance = React.useMemo(() => new Chess(), []);

  const resetGame = () => {
    chessInstance.reset();
    dispatch({ type: 'RESET_GAME' });
  };

  const undoMove = (): boolean => {
    const undone = chessInstance.undo();
    if (!undone) return false;
    dispatch({ type: 'UNDO_MOVE' });
    return true;
  };

  const redoMove = (): boolean => {
    const next = (state.redoStack && state.redoStack[0]) || undefined;
    if (!next) return false;
    // Apply move on chess engine first
    const result = chessInstance.move({ from: next.from as any, to: next.to as any, promotion: next.promotion as any });
    if (!result) return false;
    dispatch({ type: 'REDO_MOVE' });
    return true;
  };

  // Effect to update board pieces whenever the game state changes
  useEffect(() => {
    const updateBoardState = () => {
      // Get current pieces on the board
      const board = chessInstance.board().flat().filter(Boolean);
      const pieces: PiecePosition[] = board.map((square: any) => ({
        type: square.type,
        color: square.color,
        square: square.square,
      }));

      dispatch({ type: 'UPDATE_PIECES', payload: pieces });

      // Update current turn
      dispatch({
        type: 'UPDATE_CURRENT_TURN',
        payload: chessInstance.turn() as PieceColor,
      });

      // Update game status
      const status: GameStatus = chessInstance.isCheckmate()
        ? 'checkmate'
        : chessInstance.isDraw()
        ? 'draw'
        : chessInstance.isStalemate()
        ? 'stalemate'
        : chessInstance.isThreefoldRepetition()
        ? 'repetition'
        : chessInstance.isInsufficientMaterial()
        ? 'insufficient'
        : chessInstance.isCheck()
        ? 'check'
        : 'ongoing';

      dispatch({
        type: 'UPDATE_GAME_STATUS',
        payload: {
          status,
          check: chessInstance.isCheck(),
        },
      });
    };

    updateBoardState();
  }, [chessInstance, state.lastMove, state.moveHistory]);

  return (
    <GameContext.Provider value={{ state, dispatch, chess: chessInstance, undoMove, redoMove, resetGame }}>
      {children}
    </GameContext.Provider>
  );
};

// Custom hook for using the game context
export const useGameContext = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGameContext must be used within a GameProvider');
  }
  return context;
};
