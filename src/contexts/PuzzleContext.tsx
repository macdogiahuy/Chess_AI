import React, { createContext, ReactNode, useContext, useReducer } from 'react';
import { PuzzleData, PuzzleState } from '../types/chess';

// Initial state for puzzles
const initialState: PuzzleState = {
  currentPuzzle: null,
  moveIndex: 0,
  status: 'loading',
  userMoves: [],
};

// Action types
type PuzzleAction =
  | { type: 'SET_PUZZLE'; payload: PuzzleData }
  | { type: 'START_SOLVING'; payload: number } // timestamp
  | { type: 'ADD_USER_MOVE'; payload: string } // move in UCI format
  | { type: 'INCREMENT_MOVE_INDEX' }
  | { type: 'SET_STATUS'; payload: PuzzleState['status'] }
  | {
      type: 'COMPLETE_PUZZLE';
      payload: { endTime: number; ratingChange: number };
    }
  | { type: 'RESET_PUZZLE' };

// Puzzle reducer function
function puzzleReducer(state: PuzzleState, action: PuzzleAction): PuzzleState {
  switch (action.type) {
    case 'SET_PUZZLE':
      return {
        ...state,
        currentPuzzle: action.payload,
        moveIndex: 0,
        status: 'ready',
        userMoves: [],
        startTime: undefined,
        endTime: undefined,
        ratingChange: undefined,
      };
    case 'START_SOLVING':
      return {
        ...state,
        status: 'solving',
        startTime: action.payload,
      };
    case 'ADD_USER_MOVE':
      return {
        ...state,
        userMoves: [...state.userMoves, action.payload],
      };
    case 'INCREMENT_MOVE_INDEX':
      return {
        ...state,
        moveIndex: state.moveIndex + 1,
      };
    case 'SET_STATUS':
      return {
        ...state,
        status: action.payload,
      };
    case 'COMPLETE_PUZZLE':
      return {
        ...state,
        status: state.status === 'solving' ? 'success' : state.status,
        endTime: action.payload.endTime,
        ratingChange: action.payload.ratingChange,
      };
    case 'RESET_PUZZLE':
      return {
        ...initialState,
      };
    default:
      return state;
  }
}

// Create the context
export const PuzzleContext = createContext<
  | {
      state: PuzzleState;
      dispatch: React.Dispatch<PuzzleAction>;
    }
  | undefined
>(undefined);

// Context provider component
export const PuzzleProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(puzzleReducer, initialState);

  return (
    <PuzzleContext.Provider value={{ state, dispatch }}>
      {children}
    </PuzzleContext.Provider>
  );
};

// Custom hook for using the puzzle context
export const usePuzzleContext = () => {
  const context = useContext(PuzzleContext);
  if (context === undefined) {
    throw new Error('usePuzzleContext must be used within a PuzzleProvider');
  }
  return context;
};
