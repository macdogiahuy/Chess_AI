import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameContext } from '../contexts/GameContext';

interface TimeControl {
  initialTime: number; // Initial time in seconds
  increment: number; // Increment per move in seconds
}

/**
 * Custom hook for managing chess game timer
 * @param whiteTimeControl Time control settings for white player
 * @param blackTimeControl Time control settings for black player
 * @returns Timer state and control functions
 */
export const useChessTimer = (
  whiteTimeControl: TimeControl = { initialTime: 600, increment: 10 },
  blackTimeControl: TimeControl = { initialTime: 600, increment: 10 },
) => {
  const { state } = useGameContext();
  const [whiteTime, setWhiteTime] = useState(whiteTimeControl.initialTime);
  const [blackTime, setBlackTime] = useState(blackTimeControl.initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [activePlayer, setActivePlayer] = useState<'w' | 'b'>('w');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastMoveTimeRef = useRef<number | null>(null);

  // Reset the timer to initial values
  const resetTimer = useCallback(() => {
    setWhiteTime(whiteTimeControl.initialTime);
    setBlackTime(blackTimeControl.initialTime);
    setIsRunning(false);
    setActivePlayer('w');
    lastMoveTimeRef.current = null;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [whiteTimeControl.initialTime, blackTimeControl.initialTime]);

  // Start the timer
  const startTimer = useCallback(() => {
    if (isRunning) return;

    setIsRunning(true);
    lastMoveTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      if (activePlayer === 'w') {
        setWhiteTime((prev) => Math.max(0, prev - 1));
      } else {
        setBlackTime((prev) => Math.max(0, prev - 1));
      }
    }, 1000);
  }, [isRunning, activePlayer]);

  // Pause the timer
  const pauseTimer = useCallback(() => {
    if (!isRunning) return;

    setIsRunning(false);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [isRunning]);

  // Switch active player
  const switchPlayer = useCallback(() => {
    // Apply increment to the player who just moved
    if (activePlayer === 'w') {
      setWhiteTime((prev) => prev + whiteTimeControl.increment);
      setActivePlayer('b');
    } else {
      setBlackTime((prev) => prev + blackTimeControl.increment);
      setActivePlayer('w');
    }

    // Reset the move time reference
    lastMoveTimeRef.current = Date.now();
  }, [activePlayer, whiteTimeControl.increment, blackTimeControl.increment]);

  // Format time for display (mm:ss)
  const formatTime = useCallback((timeInSeconds: number): string => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}`;
  }, []);

  // Check if a player has lost on time
  const hasTimedOut = useCallback((): 'w' | 'b' | null => {
    if (whiteTime <= 0) return 'w';
    if (blackTime <= 0) return 'b';
    return null;
  }, [whiteTime, blackTime]);

  // Monitor move changes from the game context
  useEffect(() => {
    if (!isRunning) return;

    // When a move is made, switch the active player
    if (state.lastMove && state.currentTurn !== activePlayer) {
      switchPlayer();
    }
  }, [
    state.lastMove,
    state.currentTurn,
    activePlayer,
    isRunning,
    switchPlayer,
  ]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return {
    whiteTime,
    blackTime,
    formattedWhiteTime: formatTime(whiteTime),
    formattedBlackTime: formatTime(blackTime),
    isRunning,
    activePlayer,
    startTimer,
    pauseTimer,
    resetTimer,
    hasTimedOut,
  };
};

export default useChessTimer;
