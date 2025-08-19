import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { PieceColor } from '../types/chess';
import soundUtils from '../utils/soundUtils';
import { useGameContext } from './GameContext';

// Time settings in seconds
export type TimeControlSetting = {
  minutes: number;
  increment: number;
  name: string;
};

export const TIME_CONTROL_PRESETS: TimeControlSetting[] = [
  { minutes: 1, increment: 0, name: 'Bullet (1 min)' },
  { minutes: 3, increment: 0, name: 'Blitz (3 min)' },
  { minutes: 3, increment: 2, name: 'Blitz (3+2)' },
  { minutes: 5, increment: 0, name: 'Blitz (5 min)' },
  { minutes: 5, increment: 3, name: 'Blitz (5+3)' },
  { minutes: 10, increment: 0, name: 'Rapid (10 min)' },
  { minutes: 15, increment: 10, name: 'Rapid (15+10)' },
  { minutes: 30, increment: 0, name: 'Classical (30 min)' },
  { minutes: 0, increment: 0, name: 'No Time Limit' },
];

type TimeControlContextType = {
  selectedTimeControl: TimeControlSetting;
  setTimeControl: (setting: TimeControlSetting) => void;
  whiteTime: number;
  blackTime: number;
  isRunning: boolean;
  isPaused: boolean;
  startClock: () => void;
  stopClock: () => void;
  pauseClock: () => void;
  resumeClock: () => void;
  resetClock: () => void;
  addIncrement: (color: PieceColor) => void;
  isTimeOut: boolean;
  timeOutColor: PieceColor | null;
  lowTimeThreshold: number;
};

const TimeControlContext = createContext<TimeControlContextType | undefined>(
  undefined,
);

interface TimeControlProviderProps {
  children: ReactNode;
}

export const TimeControlProvider: React.FC<TimeControlProviderProps> = ({
  children,
}) => {
  const { state } = useGameContext();

  // Default to 10 minute time control
  const [selectedTimeControl, setSelectedTimeControl] =
    useState<TimeControlSetting>(TIME_CONTROL_PRESETS[5]);

  const [whiteTime, setWhiteTime] = useState(selectedTimeControl.minutes * 60);
  const [blackTime, setBlackTime] = useState(selectedTimeControl.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeColor, setActiveColor] = useState<PieceColor>('w');
  const [isTimeOut, setIsTimeOut] = useState(false);
  const [timeOutColor, setTimeOutColor] = useState<PieceColor | null>(null);
  const lowTimeThreshold = 30; // Seconds remaining to trigger low time warnings

  // Reset clocks when changing time control
  useEffect(() => {
    if (selectedTimeControl.minutes === 0) {
      // No time limit
      setWhiteTime(Infinity);
      setBlackTime(Infinity);
    } else {
      setWhiteTime(selectedTimeControl.minutes * 60);
      setBlackTime(selectedTimeControl.minutes * 60);
    }
    setIsTimeOut(false);
    setTimeOutColor(null);
  }, [selectedTimeControl]);

  // Update active color when turn changes
  useEffect(() => {
    setActiveColor(state.currentTurn);
  }, [state.currentTurn]);

  // Clock tick effect
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    if (isRunning && !isPaused && selectedTimeControl.minutes > 0) {
      timer = setInterval(() => {
        if (activeColor === 'w') {
          setWhiteTime((prevTime) => {
            const newTime = prevTime - 1;
            if (newTime <= 0) {
              setIsTimeOut(true);
              setTimeOutColor('w');
              soundUtils.playSound('timeout');
              stopClock();
              return 0;
            }
            // Play low time sound
            if (
              newTime === lowTimeThreshold ||
              (newTime <= 10 && newTime % 2 === 0)
            ) {
              soundUtils.playSound('lowTime');
            }
            return newTime;
          });
        } else {
          setBlackTime((prevTime) => {
            const newTime = prevTime - 1;
            if (newTime <= 0) {
              setIsTimeOut(true);
              setTimeOutColor('b');
              soundUtils.playSound('timeout');
              stopClock();
              return 0;
            }
            // Play low time sound
            if (
              newTime === lowTimeThreshold ||
              (newTime <= 10 && newTime % 2 === 0)
            ) {
              soundUtils.playSound('lowTime');
            }
            return newTime;
          });
        }
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, isPaused, activeColor, selectedTimeControl.minutes]);

  // Set time control
  const setTimeControl = (setting: TimeControlSetting) => {
    setSelectedTimeControl(setting);
    resetClock();
  };

  // Start the clock
  const startClock = () => {
    if (!isRunning && !isTimeOut) {
      setIsRunning(true);
      setIsPaused(false);
    }
  };

  // Stop the clock
  const stopClock = () => {
    setIsRunning(false);
  };

  // Pause the clock
  const pauseClock = () => {
    setIsPaused(true);
  };

  // Resume the clock
  const resumeClock = () => {
    setIsPaused(false);
  };

  // Reset the clock
  const resetClock = () => {
    stopClock();
    if (selectedTimeControl.minutes === 0) {
      // No time limit
      setWhiteTime(Infinity);
      setBlackTime(Infinity);
    } else {
      setWhiteTime(selectedTimeControl.minutes * 60);
      setBlackTime(selectedTimeControl.minutes * 60);
    }
    setActiveColor('w'); // White starts
    setIsTimeOut(false);
    setTimeOutColor(null);
  };

  // Add increment after a move
  const addIncrement = (color: PieceColor) => {
    if (selectedTimeControl.increment <= 0) return;

    if (color === 'w') {
      setWhiteTime((prevTime) => prevTime + selectedTimeControl.increment);
    } else {
      setBlackTime((prevTime) => prevTime + selectedTimeControl.increment);
    }
  };

  return (
    <TimeControlContext.Provider
      value={{
        selectedTimeControl,
        setTimeControl,
        whiteTime,
        blackTime,
        isRunning,
        isPaused,
        startClock,
        stopClock,
        pauseClock,
        resumeClock,
        resetClock,
        addIncrement,
        isTimeOut,
        timeOutColor,
        lowTimeThreshold,
      }}
    >
      {children}
    </TimeControlContext.Provider>
  );
};

export const useTimeControl = () => {
  const context = useContext(TimeControlContext);
  if (context === undefined) {
    throw new Error('useTimeControl must be used within a TimeControlProvider');
  }
  return context;
};
