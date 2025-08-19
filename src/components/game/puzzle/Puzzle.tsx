import React, { useCallback, useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import { useGameContext } from '../../../contexts/GameContext';
import { usePuzzleContext } from '../../../contexts/PuzzleContext';
import puzzleService from '../../../services/PuzzleService';
import soundUtils from '../../../utils/soundUtils';
import Chessboard from '../../Chessboard';

const Puzzle: React.FC = () => {
  const { state: puzzleState, dispatch } = usePuzzleContext();
  const { chess } = useGameContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load a new puzzle
  const loadRandomPuzzle = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const puzzleData = await puzzleService.getRandomPuzzle();
      dispatch({ type: 'SET_PUZZLE', payload: puzzleData });

      // Reset the chess instance and set up the position
      chess.load(puzzleData.fen);

      // Play game start sound
      soundUtils.playSound('game-start');
    } catch (err) {
      setError('Failed to load puzzle. Please try again.');
      console.error('Error loading puzzle:', err);
    } finally {
      setLoading(false);
    }
  }, [chess, dispatch, setError, setLoading]);

  // Start the puzzle
  const startPuzzle = () => {
    if (!puzzleState.currentPuzzle) return;

    // Record start time
    const startTime = Date.now();
    dispatch({ type: 'START_SOLVING', payload: startTime });
  };

  // Handle when a move is made on the board
  const handleMove = (from: string, to: string, promotion?: string) => {
    if (!puzzleState.currentPuzzle || puzzleState.status !== 'solving') return;

    try {
      // Check if this is a valid move in the puzzle
      const isCorrect = puzzleService.verifyMove(
        puzzleState.currentPuzzle,
        puzzleState.moveIndex,
        from,
        to,
        promotion,
      );

      if (isCorrect) {
        // Make the move in the chess instance
        const moveResult = chess.move({
          from,
          to,
          promotion: promotion || undefined,
        });

        // Play appropriate sound
        if (moveResult) {
          soundUtils.playMoveSound({
            capture: !!moveResult.captured,
            check: chess.isCheck(),
            checkmate: chess.isCheckmate(),
            castle:
              moveResult.flags.includes('k') || moveResult.flags.includes('q'),
            promotion: !!moveResult.promotion,
            enPassant: moveResult.flags.includes('e'),
          });
        }

        // Record the user's move
        const moveNotation = `${from}${to}${promotion || ''}`;
        dispatch({ type: 'ADD_USER_MOVE', payload: moveNotation });

        // Increment the move index
        dispatch({ type: 'INCREMENT_MOVE_INDEX' });

        // Check if puzzle is completed
        if (
          puzzleState.moveIndex + 1 >=
          puzzleState.currentPuzzle.moves.length
        ) {
          const endTime = Date.now();
          const timeTaken =
            (endTime - (puzzleState.startTime || endTime)) / 1000;

          // Calculate rating change
          const ratingChange = puzzleService.calculateRatingChange(
            puzzleState.currentPuzzle.rating,
            1500, // default user rating if not available
            true,
            timeTaken,
          );

          // Complete the puzzle
          dispatch({
            type: 'COMPLETE_PUZZLE',
            payload: { endTime, ratingChange },
          });

          // Play success sound
          soundUtils.playSound('checkmate');
        } else {
          // Make the computer's next move
          const computerMove = puzzleService.getNextComputerMove(
            puzzleState.currentPuzzle,
            puzzleState.moveIndex,
          );

          if (computerMove) {
            setTimeout(() => {
              const moveResult = chess.move({
                from: computerMove.from,
                to: computerMove.to,
                promotion: computerMove.promotion,
              });

              // Play sound for computer move
              if (moveResult) {
                soundUtils.playMoveSound({
                  capture: !!moveResult.captured,
                  check: chess.isCheck(),
                  checkmate: chess.isCheckmate(),
                  castle:
                    moveResult.flags.includes('k') ||
                    moveResult.flags.includes('q'),
                  promotion: !!moveResult.promotion,
                  enPassant: moveResult.flags.includes('e'),
                });
              }

              // Increment the move index
              dispatch({ type: 'INCREMENT_MOVE_INDEX' });
            }, 500); // Short delay before computer's move
          }
        }
      } else {
        // Incorrect move
        soundUtils.playSound('illegal');
        dispatch({ type: 'SET_STATUS', payload: 'failed' });

        // Calculate rating change for failure
        const endTime = Date.now();
        const timeTaken = (endTime - (puzzleState.startTime || endTime)) / 1000;
        const ratingChange = puzzleService.calculateRatingChange(
          puzzleState.currentPuzzle.rating,
          1500, // default user rating
          false,
          timeTaken,
        );

        dispatch({
          type: 'COMPLETE_PUZZLE',
          payload: { endTime, ratingChange },
        });
      }
    } catch (err) {
      console.error('Error handling move:', err);
      setError('An error occurred while making the move.');
    }
  };

  // Reset the current puzzle
  const resetPuzzle = () => {
    if (!puzzleState.currentPuzzle) return;

    // Reset the chess instance to the original position
    chess.load(puzzleState.currentPuzzle.fen);

    // Reset the puzzle state
    dispatch({ type: 'RESET_PUZZLE' });
    dispatch({ type: 'SET_PUZZLE', payload: puzzleState.currentPuzzle });
  };

  // Load a puzzle when the component mounts
  useEffect(() => {
    loadRandomPuzzle();

    // Preload sounds
    soundUtils.preloadSounds();

    // Clean up on unmount
    return () => {
      soundUtils.stopAllSounds();
    };
  }, [loadRandomPuzzle]);

  // Calculate the puzzle status text
  const getPuzzleStatusText = () => {
    switch (puzzleState.status) {
      case 'loading':
        return 'Loading puzzle...';
      case 'ready':
        return 'Ready to start! Make your first move.';
      case 'solving':
        return 'Solving puzzle...';
      case 'success':
        return `Puzzle solved! Rating change: ${
          puzzleState.ratingChange && puzzleState.ratingChange > 0 ? '+' : ''
        }${puzzleState.ratingChange ?? 0}`;
      case 'failed':
        return `Incorrect move. Rating change: ${
          puzzleState.ratingChange ?? 0
        }`;
      default:
        return '';
    }
  };

  // Calculate time taken
  const getTimeTaken = () => {
    if (!puzzleState.startTime) return '0s';
    const endTime = puzzleState.endTime || Date.now();
    const seconds = Math.floor((endTime - puzzleState.startTime) / 1000);

    if (seconds < 60) {
      return `${seconds}s`;
    } else {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return `${minutes}m ${remainingSeconds}s`;
    }
  };

  return (
    <div className="flex flex-col">
      <div className="mb-4">
        <h2 className="text-xl font-bold mb-2">Chess Puzzle</h2>
        {puzzleState.currentPuzzle && (
          <div className="flex flex-wrap justify-between items-center mb-2">
            <div>
              <span className="text-gray-500">Difficulty:</span>{' '}
              <span className="font-medium">
                {puzzleState.currentPuzzle.rating}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Themes:</span>{' '}
              <span className="font-medium">
                {puzzleState.currentPuzzle.themes.join(', ')}
              </span>
            </div>
            {puzzleState.startTime && (
              <div>
                <span className="text-gray-500">Time:</span>{' '}
                <span className="font-medium">{getTimeTaken()}</span>
              </div>
            )}
          </div>
        )}
        <div
          className={`bg-gray-100 dark:bg-gray-800 p-3 rounded ${
            loading ? 'animate-pulse' : ''
          }`}
        >
          <p className="text-sm">{error || getPuzzleStatusText()}</p>
        </div>
      </div>

      <DndProvider backend={HTML5Backend}>
        <div className="mb-4">
          <Chessboard onMove={handleMove} />
        </div>
      </DndProvider>

      <div className="flex space-x-2">
        {puzzleState.status === 'ready' && (
          <button
            onClick={startPuzzle}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Start Puzzle
          </button>
        )}

        {(puzzleState.status === 'success' ||
          puzzleState.status === 'failed') && (
          <button
            onClick={loadRandomPuzzle}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Next Puzzle
          </button>
        )}

        <button
          onClick={resetPuzzle}
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          disabled={puzzleState.status === 'loading'}
        >
          Reset
        </button>

        {puzzleState.currentPuzzle?.gameUrl && (
          <a
            href={puzzleState.currentPuzzle.gameUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            View Original Game
          </a>
        )}
      </div>
    </div>
  );
};

export default Puzzle;
