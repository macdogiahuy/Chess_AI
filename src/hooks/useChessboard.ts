import { useCallback, useRef } from 'react';
import { useGameContext } from '../contexts/GameContext';
import { useSettings } from '../contexts/SettingsContext';
import SoundService from '../services/SoundService';
import { PieceType, Square } from '../types/chess';

/**
 * Custom hook for chess board operations
 * Provides functions for selecting pieces, making moves, etc.
 */
export const useChessboard = () => {
  const { state, dispatch, chess } = useGameContext();
  const { settings } = useSettings();

  // Use refs to break circular dependencies in useCallbacks
  const makeMoveRef = useRef<
    (from: Square, to: Square, promotion?: PieceType) => boolean
  >(() => false);

  /**
   * Converts algebraic notation to board coordinates
   * @param square Algebraic notation (e.g. 'e4')
   * @returns Coordinates [row, col] (0-based)
   */
  const squareToCoords = useCallback((square: Square): [number, number] => {
    const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
    const rank = 8 - parseInt(square.charAt(1));
    return [rank, file];
  }, []);

  /**
   * Converts board coordinates to algebraic notation
   * @param row Row (0-based)
   * @param col Column (0-based)
   * @returns Square in algebraic notation (e.g. 'e4')
   */
  const coordsToSquare = useCallback((row: number, col: number): Square => {
    const file = String.fromCharCode('a'.charCodeAt(0) + col);
    const rank = 8 - row;
    return `${file}${rank}` as Square;
  }, []);

  /**
   * Gets valid moves for a piece at a given square
   * @param square Square in algebraic notation
   * @returns Array of valid destination squares
   */
  const getValidMoves = useCallback(
    (square: Square): Square[] => {
      try {
        const moves = chess.moves({
          square: square as any,
          verbose: true,
        });
        return moves.map((move: any) => move.to as Square);
      } catch (error) {
        console.error('Error getting valid moves:', error);
        return [];
      }
    },
    [chess],
  );

  /**
   * Makes a move on the board
   * @param from Starting square
   * @param to Destination square
   * @param promotion Piece to promote to (default: 'q' for queen)
   * @returns Boolean indicating if the move was successful
   */
  const makeMove = useCallback(
    (from: Square, to: Square, promotion: PieceType = 'q'): boolean => {
      try {
        const moveResult = chess.move({
          from,
          to,
          promotion,
        });

        if (moveResult) {
          dispatch({
            type: 'MAKE_MOVE',
            payload: {
              from,
              to,
              moveDetails: {
                ...moveResult,
                from,
                to,
                piece: moveResult.piece as PieceType,
                color: moveResult.color as 'w' | 'b',
                san: moveResult.san,
                flags: moveResult.flags,
                timestamp: Date.now(),
              },
            },
          });

          // Play appropriate sound
          if (settings.soundEnabled) {
            SoundService.playMoveSound({
              isCapture: moveResult.captured !== undefined,
              isCheck: chess.isCheck(),
              isCheckmate: chess.isCheckmate(),
              isCastle:
                moveResult.flags.includes('k') ||
                moveResult.flags.includes('q'),
              isPromotion: moveResult.flags.includes('p'),
            });
          }

          return true;
        }
        return false;
      } catch (error) {
        console.error('Error making move:', error);
        return false;
      }
    },
    [chess, dispatch, settings.soundEnabled],
  );

  // Update the ref after defining makeMove
  makeMoveRef.current = makeMove;

  /**
   * Selects a square on the board
   * @param square Square in algebraic notation
   */
  const selectSquare = useCallback(
    (square: Square | null) => {
      // If selecting a piece
      if (square && !state.selectedSquare) {
        const piece = state.pieces.find((p) => p.square === square);

        // Check if the piece belongs to the current player
        if (piece && piece.color === state.currentTurn) {
          const validMoves = getValidMoves(square);
          dispatch({ type: 'SELECT_SQUARE', payload: square });
          dispatch({ type: 'SET_VALID_MOVES', payload: validMoves });
        }
      }
      // If deselecting or selecting an empty square
      else if (!square || square === state.selectedSquare) {
        dispatch({ type: 'SELECT_SQUARE', payload: null });
        dispatch({ type: 'SET_VALID_MOVES', payload: [] });
      }
      // If a piece is already selected and clicking on a different square
      else if (state.selectedSquare) {
        const isValidMove = state.validMoves.includes(square);

        if (isValidMove) {
          makeMoveRef.current(state.selectedSquare, square);
        } else {
          // Check if clicking on another own piece
          const piece = state.pieces.find((p) => p.square === square);
          if (piece && piece.color === state.currentTurn) {
            const validMoves = getValidMoves(square);
            dispatch({ type: 'SELECT_SQUARE', payload: square });
            dispatch({ type: 'SET_VALID_MOVES', payload: validMoves });
          } else {
            // Deselect if clicking elsewhere
            dispatch({ type: 'SELECT_SQUARE', payload: null });
            dispatch({ type: 'SET_VALID_MOVES', payload: [] });

            // Play invalid move sound
            if (settings.soundEnabled) {
              SoundService.playSound('illegal');
            }
          }
        }
      }
    },
    [
      state.selectedSquare,
      state.validMoves,
      state.pieces,
      state.currentTurn,
      dispatch,
      getValidMoves,
      settings.soundEnabled,
    ],
  );

  /**
   * Undoes the last move
   * @returns Boolean indicating if the undo was successful
   */
  const undoMove = useCallback((): boolean => {
    try {
      const undoneMove = chess.undo();
      if (undoneMove) {
        dispatch({ type: 'UNDO_MOVE' });

        // Play move sound
        if (settings.soundEnabled) {
          SoundService.playSound('move');
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error('Error undoing move:', error);
      return false;
    }
  }, [chess, dispatch, settings.soundEnabled]);

  /**
   * Resets the game to the starting position
   */
  const resetGame = useCallback(() => {
    chess.reset();
    dispatch({ type: 'RESET_GAME' });

    // Play game start sound
    if (settings.soundEnabled) {
      SoundService.playSound('gameStart');
    }
  }, [chess, dispatch, settings.soundEnabled]);

  /**
   * Gets the current board orientation
   * @returns Boolean indicating if the board is flipped
   */
  const isBoardFlipped = useCallback((): boolean => {
    return settings.flipBoard;
  }, [settings.flipBoard]);

  return {
    // Current state
    pieces: state.pieces,
    selectedSquare: state.selectedSquare,
    validMoves: state.validMoves,
    lastMove: state.lastMove,
    currentTurn: state.currentTurn,
    gameStatus: state.status,
    moveHistory: state.moveHistory,

    // Methods
    selectSquare,
    makeMove,
    undoMove,
    resetGame,
    getValidMoves,
    squareToCoords,
    coordsToSquare,
    isBoardFlipped,
  };
};

export default useChessboard;
