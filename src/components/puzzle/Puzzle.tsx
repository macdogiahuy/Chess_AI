import { Chess } from 'chess.js';
import React, { useEffect, useRef, useState } from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { usePuzzleContext } from '../../contexts/PuzzleContext';
import puzzleService from '../../services/PuzzleService';
import { PieceColor, PuzzleData, Square } from '../../types/chess';
import soundUtils from '../../utils/soundUtils';
import Chessboard from '../chess/Chessboard';

interface PuzzleProps {
  puzzleId?: string;
  onComplete?: (success: boolean, rating?: number) => void;
}

const Puzzle: React.FC<PuzzleProps> = ({ puzzleId, onComplete }) => {
  // Contexts
  const { state: puzzleState, dispatch } = usePuzzleContext();
  const { chess } = useGameContext();

  // Refs
  const chessInstanceRef = useRef(new Chess());

  // State
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string>('');
  const [showHint, setShowHint] = useState(false);
  const [playerColor, setPlayerColor] = useState<PieceColor>('w');

  // Effect to load a puzzle when component mounts or puzzleId changes
  useEffect(() => {
    const loadPuzzle = async () => {
      setLoading(true);
      setMessage('Loading puzzle...');

      try {
        let puzzle: PuzzleData;

        if (puzzleId) {
          puzzle = await puzzleService.getPuzzleById(puzzleId);
        } else {
          puzzle = await puzzleService.getRandomPuzzle();
        }

        // Reset the chess instance and set up the puzzle position
        chessInstanceRef.current = new Chess(puzzle.fen);

        // Set player color from the puzzle data
        setPlayerColor(puzzle.playerColor);

        // Update puzzle context with the new puzzle
        dispatch({ type: 'SET_PUZZLE', payload: puzzle });

        // If there's an initial move (opponent's move leading to the puzzle)
        if (puzzle.initialMove) {
          const { from, to, promotion } = puzzle.initialMove;
          chessInstanceRef.current.move({
            from,
            to,
            promotion: promotion as any,
          });
        }

        setMessage('Your turn. Find the best move!');
        setLoading(false);
      } catch (error) {
        console.error('Error loading puzzle:', error);
        setMessage('Error loading puzzle. Please try again.');
        setLoading(false);
      }
    };

    loadPuzzle();
  }, [puzzleId, dispatch]);

  // Handle move made by the player
  const handleMove = (from: Square, to: Square, promotion?: string) => {
    if (!puzzleState.currentPuzzle || loading) return false;

    // Start timing if this is the first move
    if (puzzleState.status === 'ready') {
      dispatch({ type: 'START_SOLVING', payload: Date.now() });
    }

    // Convert move to UCI format
    const moveUci = `${from}${to}${promotion || ''}`;

    // Check if the move is correct
    const isCorrect = puzzleService.verifyMove(
      puzzleState.currentPuzzle,
      puzzleState.moveIndex,
      from,
      to,
      promotion,
    );

    if (isCorrect) {
      // Record the user's move
      dispatch({ type: 'ADD_USER_MOVE', payload: moveUci });

      // Make the move on the board
      chessInstanceRef.current.move({ from, to, promotion: promotion as any });

      // Play sound based on the move
      soundUtils.playMoveSound({
        capture: Boolean(
          chessInstanceRef.current.history({ verbose: true }).slice(-1)[0]
            ?.captured,
        ),
        check: chessInstanceRef.current.isCheck(),
        checkmate: chessInstanceRef.current.isCheckmate(),
        castle: moveUci.includes('O-O'),
        promotion: Boolean(promotion),
      });

      // Increment move index
      dispatch({ type: 'INCREMENT_MOVE_INDEX' });

      // If there are more moves in the puzzle
      if (puzzleState.moveIndex + 1 < puzzleState.currentPuzzle.moves.length) {
        // Get the next computer move
        const nextMove = puzzleService.getNextComputerMove(
          puzzleState.currentPuzzle,
          puzzleState.moveIndex,
        );

        if (nextMove) {
          // Make the computer's move after a short delay
          setTimeout(() => {
            chessInstanceRef.current.move({
              from: nextMove.from,
              to: nextMove.to,
              promotion: nextMove.promotion as any,
            });

            // Play sound for computer move
            soundUtils.playMoveSound({
              capture: Boolean(
                chessInstanceRef.current.history({ verbose: true }).slice(-1)[0]
                  ?.captured,
              ),
              check: chessInstanceRef.current.isCheck(),
              checkmate: chessInstanceRef.current.isCheckmate(),
              castle: nextMove.from === 'e1' && nextMove.to === 'g1',
              promotion: Boolean(nextMove.promotion),
            });

            dispatch({ type: 'INCREMENT_MOVE_INDEX' });

            // If this was the last move in the puzzle
            if (
              puzzleState.moveIndex + 1 >=
              (puzzleState.currentPuzzle?.moves?.length || 0)
            ) {
              // Puzzle completed successfully
              const endTime = Date.now();
              const timeTaken =
                (endTime - (puzzleState.startTime || endTime)) / 1000;
              const ratingChange = puzzleService.calculateRatingChange(
                puzzleState.currentPuzzle?.rating || 1200,
                1500, // Default user rating if not available
                true,
                timeTaken,
              );

              dispatch({
                type: 'COMPLETE_PUZZLE',
                payload: { endTime, ratingChange },
              });

              setMessage('Puzzle solved correctly! Well done!');
              soundUtils.playSound('checkmate');

              if (onComplete) {
                onComplete(true, ratingChange);
              }
            }
          }, 500);
        }
      } else {
        // Puzzle completed successfully with the last move
        const endTime = Date.now();
        const timeTaken = (endTime - (puzzleState.startTime || endTime)) / 1000;
        const ratingChange = puzzleService.calculateRatingChange(
          puzzleState.currentPuzzle.rating,
          1500, // Default user rating if not available
          true,
          timeTaken,
        );

        dispatch({
          type: 'COMPLETE_PUZZLE',
          payload: { endTime, ratingChange },
        });

        setMessage('Puzzle solved correctly! Well done!');
        soundUtils.playSound('checkmate');

        if (onComplete) {
          onComplete(true, ratingChange);
        }
      }

      return true;
    } else {
      // Incorrect move
      soundUtils.playSound('illegal');
      setMessage('Incorrect move. Try again!');

      // Mark puzzle as failed
      dispatch({ type: 'SET_STATUS', payload: 'failed' });

      const endTime = Date.now();
      const timeTaken = (endTime - (puzzleState.startTime || endTime)) / 1000;
      const ratingChange = puzzleService.calculateRatingChange(
        puzzleState.currentPuzzle.rating,
        1500, // Default user rating if not available
        false,
        timeTaken,
      );

      if (onComplete) {
        onComplete(false, ratingChange);
      }

      return false;
    }
  };

  // Toggle hint
  const toggleHint = () => {
    if (!puzzleState.currentPuzzle || puzzleState.status !== 'solving') return;

    setShowHint(!showHint);
    if (!showHint) {
      const nextMove = puzzleService.getNextComputerMove(
        puzzleState.currentPuzzle,
        puzzleState.moveIndex,
      );

      if (nextMove) {
        setMessage(
          `Hint: Try moving from ${nextMove.from.toUpperCase()} to ${nextMove.to.toUpperCase()}`,
        );
      }
    } else {
      setMessage('Your turn. Find the best move!');
    }
  };

  // Get a new puzzle
  const getNewPuzzle = () => {
    // Reset the puzzle state
    dispatch({ type: 'RESET_PUZZLE' });

    // Reload with a new random puzzle
    // This will trigger the useEffect to load a new puzzle
    window.location.reload();
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full max-w-6xl mx-auto">
      {/* Chessboard */}
      <div className="flex-1">
        <div
          className="chessboard-container"
          style={{ maxWidth: '600px', margin: '0 auto' }}
        >
          <Chessboard />
        </div>

        {/* Status message */}
        <div className="mt-4 p-3 bg-purple-100 rounded-md text-purple-800">
          {message}
        </div>
      </div>

      {/* Puzzle info panel */}
      <div className="w-full lg:w-80 bg-white p-4 rounded-md shadow-md">
        <h2 className="text-xl font-bold mb-2">Chess Puzzle</h2>

        {puzzleState.currentPuzzle && (
          <div>
            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-1">Puzzle Rating</div>
              <div className="font-semibold">
                {puzzleState.currentPuzzle.rating}
              </div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-1">Themes</div>
              <div className="flex flex-wrap gap-1">
                {puzzleState.currentPuzzle?.themes.map((theme: string) => (
                  <span
                    key={theme}
                    className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full"
                  >
                    {theme}
                  </span>
                ))}
              </div>
            </div>

            {puzzleState.status === 'success' && (
              <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-md">
                <div className="font-semibold">Puzzle Solved!</div>
                {puzzleState.ratingChange && (
                  <div className="text-sm mt-1">
                    Rating change: {puzzleState.ratingChange > 0 ? '+' : ''}
                    {puzzleState.ratingChange}
                  </div>
                )}
                {puzzleState.startTime && puzzleState.endTime && (
                  <div className="text-sm mt-1">
                    Time:{' '}
                    {(
                      (puzzleState.endTime - puzzleState.startTime) /
                      1000
                    ).toFixed(1)}
                    s
                  </div>
                )}
              </div>
            )}

            {puzzleState.status === 'failed' && (
              <div className="mb-4 p-3 bg-red-100 text-red-800 rounded-md">
                <div className="font-semibold">Incorrect Solution</div>
                <div className="text-sm mt-1">
                  Try again or see the solution
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex flex-col gap-2 mt-4">
              <button
                onClick={toggleHint}
                disabled={
                  loading ||
                  puzzleState.status === 'success' ||
                  puzzleState.status === 'failed'
                }
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-50"
              >
                <span>💡</span>
                <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
              </button>

              <button
                onClick={getNewPuzzle}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded"
              >
                <span>🔄</span>
                <span>New Puzzle</span>
              </button>

              {(puzzleState.status === 'success' ||
                puzzleState.status === 'failed') && (
                <button
                  onClick={() => {
                    // Show solution logic here
                    // Could animate through the correct moves
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded"
                >
                  <span>👁️</span>
                  <span>View Solution</span>
                </button>
              )}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Puzzle;
