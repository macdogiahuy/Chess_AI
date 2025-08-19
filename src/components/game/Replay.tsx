import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useGameContext } from '../../contexts/GameContext';

// Simple icon components using Unicode
const Icons = {
  X: () => <span>✕</span>,
  Play: () => <span>▶️</span>,
  Pause: () => <span>⏸️</span>,
  SkipBack: () => <span>⏮️</span>,
  SkipForward: () => <span>⏭️</span>,
  ChevronLeft: () => <span>◀️</span>,
  ChevronRight: () => <span>▶️</span>,
  RotateCcw: () => <span>⟲</span>,
};

interface ReplayProps {
  isOpen: boolean;
  onClose: () => void;
}

const Replay: React.FC<ReplayProps> = ({ isOpen, onClose }) => {
  const { state, dispatch } = useGameContext();
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000); // milliseconds

  const moves = state.moveHistory;
  const totalMoves = moves.length;

  // Auto-play functionality
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying && currentMoveIndex < totalMoves - 1) {
      interval = setInterval(() => {
        setCurrentMoveIndex((prev) => {
          if (prev < totalMoves - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, playbackSpeed);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentMoveIndex, totalMoves, playbackSpeed]);

  // Apply moves up to current index
  useEffect(() => {
    if (currentMoveIndex >= 0) {
      // Reset to initial position
      dispatch({ type: 'RESET_GAME' });

      // Apply moves up to current index
      for (let i = 0; i <= currentMoveIndex; i++) {
        const move = moves[i];
        if (move) {
          dispatch({
            type: 'MAKE_MOVE',
            payload: {
              from: move.from,
              to: move.to,
              moveDetails: move,
            },
          });
        }
      }
    }
  }, [currentMoveIndex, moves, dispatch]);

  const handlePlay = () => {
    if (currentMoveIndex >= totalMoves - 1) {
      setCurrentMoveIndex(-1);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentMoveIndex(-1);
    dispatch({ type: 'RESET_GAME' });
  };

  const handleStepForward = () => {
    if (currentMoveIndex < totalMoves - 1) {
      setCurrentMoveIndex((prev) => prev + 1);
    }
  };

  const handleStepBackward = () => {
    if (currentMoveIndex > -1) {
      setCurrentMoveIndex((prev) => prev - 1);
    }
  };

  const handleJumpToStart = () => {
    setIsPlaying(false);
    setCurrentMoveIndex(-1);
    dispatch({ type: 'RESET_GAME' });
  };

  const handleJumpToEnd = () => {
    setIsPlaying(false);
    setCurrentMoveIndex(totalMoves - 1);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    toast.success(
      `Tốc độ phát lại: ${
        speed === 500 ? 'Nhanh' : speed === 1000 ? 'Bình thường' : 'Chậm'
      }`,
    );
  };

  const formatMoveNumber = (index: number) => {
    const moveNumber = Math.floor(index / 2) + 1;
    const isWhiteMove = index % 2 === 0;
    return `${moveNumber}${isWhiteMove ? '' : '...'}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Phát lại trận đấu
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <Icons.X />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col lg:flex-row h-[calc(90vh-140px)]">
          {/* Chessboard Area */}
          <div className="flex-1 p-4 flex items-center justify-center">
            <div className="w-full max-w-md">
              {/* Placeholder for chessboard - will be rendered by parent */}
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
                <p className="text-gray-600 dark:text-gray-400">
                  Bàn cờ sẽ hiển thị ở đây
                </p>
              </div>
            </div>
          </div>

          {/* Controls and Move List */}
          <div className="lg:w-1/3 p-4 border-l border-gray-200 dark:border-gray-700">
            {/* Playback Controls */}
            <div className="mb-6">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <button
                  onClick={handleJumpToStart}
                  className="p-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  title="Về đầu"
                >
                  <Icons.SkipBack />
                </button>

                <button
                  onClick={handleStepBackward}
                  className="p-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  title="Nước trước"
                  disabled={currentMoveIndex <= -1}
                >
                  <Icons.ChevronLeft />
                </button>

                {isPlaying ? (
                  <button
                    onClick={handlePause}
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    title="Tạm dừng"
                  >
                    <Icons.Pause />
                  </button>
                ) : (
                  <button
                    onClick={handlePlay}
                    className="p-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    title="Phát"
                    disabled={totalMoves === 0}
                  >
                    <Icons.Play />
                  </button>
                )}

                <button
                  onClick={handleStepForward}
                  className="p-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  title="Nước tiếp"
                  disabled={currentMoveIndex >= totalMoves - 1}
                >
                  <Icons.ChevronRight />
                </button>

                <button
                  onClick={handleJumpToEnd}
                  className="p-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  title="Về cuối"
                >
                  <Icons.SkipForward />
                </button>
              </div>

              <button
                onClick={handleStop}
                className="w-full p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center justify-center"
                title="Dừng"
              >
                <span className="mr-2">
                  <Icons.RotateCcw />
                </span>
                Dừng
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>Tiến độ</span>
                <span>
                  {currentMoveIndex + 1} / {totalMoves}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width:
                      totalMoves > 0
                        ? `${((currentMoveIndex + 1) / totalMoves) * 100}%`
                        : '0%',
                  }}
                />
              </div>
            </div>

            {/* Speed Control */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tốc độ phát lại
              </label>
              <div className="flex space-x-2">
                {[
                  { speed: 2000, label: 'Chậm' },
                  { speed: 1000, label: 'Bình thường' },
                  { speed: 500, label: 'Nhanh' },
                ].map(({ speed, label }) => (
                  <button
                    key={speed}
                    onClick={() => handleSpeedChange(speed)}
                    className={`px-3 py-1 rounded text-sm transition-colors ${
                      playbackSpeed === speed
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Move List */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Danh sách nước đi
              </h3>
              <div className="max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                {moves.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                    Chưa có nước đi nào
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1 p-2">
                    {moves.map((move, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentMoveIndex(index)}
                        className={`p-2 text-left rounded transition-colors ${
                          currentMoveIndex === index
                            ? 'bg-blue-600 text-white'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {formatMoveNumber(index)}
                        </div>
                        <div className="font-mono">{move.san}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Replay;
