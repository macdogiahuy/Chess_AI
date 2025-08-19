import { animated, useSpring } from '@react-spring/web';
import React, { useCallback } from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { useTimeControl } from '../../contexts/TimeControlContext';
import { PieceColor } from '../../types/chess';

interface TimeControlProps {
  color: PieceColor; // 'w' for white, 'b' for black
  showPlayerInfo?: boolean; // Whether to show player info
  compact?: boolean; // Whether to use compact design
}

const TimeControl: React.FC<TimeControlProps> = ({
  color,
  showPlayerInfo = false,
  compact = false,
}) => {
  const { state } = useGameContext();
  const {
    whiteTime,
    blackTime,
    isRunning,
    lowTimeThreshold,
    isTimeOut,
    timeOutColor,
  } = useTimeControl();

  // Get the appropriate time based on color
  const timeLeft = color === 'w' ? whiteTime : blackTime;

  // Check if this clock is active
  const isActive =
    isRunning && state.currentTurn === color && state.status === 'ongoing';

  // Check if time is low
  const isLowTime = timeLeft <= lowTimeThreshold;

  // Check if this clock is timed out
  const isThisTimeout = isTimeOut && timeOutColor === color;

  // Animation for the clock when time is running low
  const pulseProps = useSpring({
    scale: isLowTime && isActive ? 1.05 : 1,
    color: isThisTimeout
      ? '#ef4444' // red-500 for timeout
      : timeLeft < 10
      ? '#ef4444' // red-500 for < 10s
      : isLowTime
      ? '#f97316' // orange-500 for low time
      : '#ffffff', // white for normal
    config: { tension: 300, friction: 10 },
  });

  // Format time from seconds to mm:ss or mm:ss.t
  const formatTime = useCallback((seconds: number): string => {
    if (seconds <= 0) return '0:00';
    if (seconds === Infinity) return '∞';

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    // For low time, show tenths of a second
    if (seconds < 10) {
      const tenths = Math.floor((seconds * 10) % 10);
      return `${mins}:${secs < 10 ? '0' : ''}${secs}.${tenths}`;
    }

    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }, []);

  return (
    <div
      className={`flex ${compact ? 'items-center' : 'flex-col'} ${
        compact ? 'w-auto' : 'w-full'
      }`}
    >
      {showPlayerInfo && (
        <div className={`text-sm text-gray-300 ${compact ? 'mr-2' : 'mb-1'}`}>
          {color === 'w' ? 'White' : 'Black'}
        </div>
      )}

      <animated.div
        style={{
          ...pulseProps,
          transform: pulseProps.scale.to((s) => `scale(${s})`),
        }}
        className={`flex items-center justify-center px-4 py-2 rounded-md transition-colors
          ${isActive ? 'bg-gray-700 ring-1 ring-blue-400' : 'bg-gray-800'} 
          ${isThisTimeout ? 'bg-red-900' : ''} 
          ${compact ? '' : 'w-full'}`}
      >
        <div
          className={`font-mono font-bold ${compact ? 'text-lg' : 'text-xl'}`}
        >
          {formatTime(timeLeft)}
        </div>
      </animated.div>
    </div>
  );
};

export default TimeControl;
