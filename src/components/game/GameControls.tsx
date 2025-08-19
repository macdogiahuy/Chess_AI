import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useGameContext } from '../../contexts/GameContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useTimeControl } from '../../contexts/TimeControlContext';

// Icons using Unicode symbols
const Icons = {
  RotateCcw: () => <span>⟲</span>,
  RotateCw: () => <span>⟳</span>,
  RefreshCw: () => <span>🔄</span>,
  Settings: () => <span>⚙️</span>,
  Volume2: () => <span>🔊</span>,
  VolumeX: () => <span>🔇</span>,
  Flag: () => <span>🏳️</span>,
  Lightbulb: () => <span>💡</span>,
  BarChart3: () => <span>📊</span>,
  Share2: () => <span>🔗</span>,
  Download: () => <span>⬇️</span>,
  Play: () => <span>▶️</span>,
  Pause: () => <span>⏸️</span>,
  Square: () => <span>⬜</span>,
};

interface GameControlsProps {
  onNewGame: () => void;
  onAnalysis: () => void;
  onSettings: () => void;
  onShare: () => void;
  onDownload: () => void;
  onHint: () => void;
  onResign: () => void;
  onDraw: () => void;
  onFlipBoard: () => void;
  onToggleSound: () => void;
  onTogglePause: () => void;
  onReplay: () => void;
}

const GameControls: React.FC<GameControlsProps> = ({
  onNewGame,
  onAnalysis,
  onSettings,
  onShare,
  onDownload,
  onHint,
  onResign,
  onDraw,
  onFlipBoard,
  onToggleSound,
  onTogglePause,
  onReplay,
}) => {
  const { state, dispatch, undoMove, redoMove, resetGame } = useGameContext();
  const { isPaused, pauseClock, resumeClock } = useTimeControl();
  const { settings } = useSettings();
  const [showConfirmResign, setShowConfirmResign] = useState(false);
  const [showConfirmDraw, setShowConfirmDraw] = useState(false);

  const [isBusy, setIsBusy] = useState(false);

  const handleUndo = async () => {
    if (state.moveHistory.length === 0)
      return toast.error('Không có nước đi để hoàn tác');
    setIsBusy(true);
    const ok = undoMove();
    setIsBusy(false);
    if (ok) toast.success('Đã hoàn tác nước đi');
  };

  const handleRedo = async () => {
    setIsBusy(true);
    const ok = redoMove();
    setIsBusy(false);
    if (!ok) toast.error('Không có nước đi để làm lại');
  };

  const handleResign = () => {
    if (showConfirmResign) {
      dispatch({
        type: 'UPDATE_GAME_STATUS',
        payload: {
          status: 'draw' as any, // Temporary fix
          check: false,
        },
      });
      toast.success('Bạn đã đầu hàng');
      setShowConfirmResign(false);
    } else {
      setShowConfirmResign(true);
      setTimeout(() => setShowConfirmResign(false), 3000);
    }
  };

  const handleDraw = () => {
    if (showConfirmDraw) {
      dispatch({
        type: 'UPDATE_GAME_STATUS',
        payload: {
          status: 'draw',
          check: false,
        },
      });
      toast.success('Ván cờ hòa');
      setShowConfirmDraw(false);
    } else {
      setShowConfirmDraw(true);
      setTimeout(() => setShowConfirmDraw(false), 3000);
    }
  };

  const handleFlipBoard = () => {
    onFlipBoard();
    toast.success('Đã lật bàn cờ');
  };

  const handleToggleSound = () => {
    onToggleSound();
    toast.success(settings.enableSound ? 'Đã tắt âm thanh' : 'Đã bật âm thanh');
  };

  const handleTogglePause = () => {
    if (isPaused) {
      resumeClock();
      toast.success('Đã tiếp tục trò chơi');
    } else {
      pauseClock();
      toast.success('Đã tạm dừng trò chơi');
    }
    onTogglePause();
  };

  const isGameActive = state.status === 'ongoing';
  const canUndo = state.moveHistory.length > 0 && isGameActive && !isBusy;
  const canRedo = (state.redoStack?.length || 0) > 0 && isGameActive && !isBusy;

  return (
    <div className="space-y-4">
      {/* Main Game Controls */}
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          {/* Resign Button */}
          <button
            onClick={handleResign}
            className={`p-2 rounded-lg transition-colors ${
              showConfirmResign
                ? 'bg-red-600 text-white'
                : 'bg-gray-700 hover:bg-red-600 text-white'
            }`}
            title="Đầu hàng"
            disabled={!isGameActive}
          >
            <Icons.Flag />
          </button>

          {/* Draw Button */}
          <button
            onClick={handleDraw}
            className={`p-2 rounded-lg transition-colors ${
              showConfirmDraw
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-700 hover:bg-yellow-600 text-white'
            }`}
            title="Đề nghị hòa"
            disabled={!isGameActive}
          >
            <Icons.Square />
          </button>
        </div>

        <div className="flex space-x-2">
          {/* Undo Button */}
          <button
            onClick={handleUndo}
            className={`p-2 rounded-lg transition-colors ${
              canUndo
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
            title="Hoàn tác"
            disabled={!canUndo}
          >
            <Icons.RotateCcw />
          </button>

          {/* Redo Button */}
          <button
            onClick={handleRedo}
            className={`p-2 rounded-lg transition-colors ${
              canRedo
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
            title="Làm lại"
            disabled={!canRedo}
          >
            <Icons.RotateCw />
          </button>
        </div>
      </div>

      {/* Secondary Controls */}
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          {/* Hint Button */}
          <button
            onClick={onHint}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title="Gợi ý"
            disabled={!isGameActive}
          >
            <Icons.Lightbulb />
          </button>

          {/* Analysis Button */}
          <button
            onClick={onAnalysis}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title="Phân tích"
          >
            <Icons.BarChart3 />
          </button>

          {/* Replay Button */}
          <button
            onClick={onReplay}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title="Phát lại"
            disabled={state.moveHistory.length === 0}
          >
            <Icons.Play />
          </button>
        </div>

        <div className="flex space-x-2">
          {/* Pause/Resume Button */}
          <button
            onClick={handleTogglePause}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title={isPaused ? 'Tiếp tục' : 'Tạm dừng'}
            disabled={!isGameActive}
          >
            {isPaused ? <Icons.Play /> : <Icons.Pause />}
          </button>

          {/* Sound Toggle */}
          <button
            onClick={handleToggleSound}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title={settings.enableSound ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {settings.enableSound ? <Icons.Volume2 /> : <Icons.VolumeX />}
          </button>
        </div>
      </div>

      {/* Utility Controls */}
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          {/* Flip Board */}
          <button
            onClick={handleFlipBoard}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title="Lật bàn cờ"
          >
            <Icons.RefreshCw />
          </button>

          {/* Settings */}
          <button
            onClick={onSettings}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title="Cài đặt"
          >
            <Icons.Settings />
          </button>
        </div>

        <div className="flex space-x-2">
          {/* Share */}
          <button
            onClick={onShare}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title="Chia sẻ"
          >
            <Icons.Share2 />
          </button>

          {/* Download */}
          <button
            onClick={onDownload}
            className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            title="Tải xuống"
          >
            <Icons.Download />
          </button>

          {/* New Game */}
          <button
            onClick={onNewGame}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            title="Ván mới"
          >
            Ván mới
          </button>
          <button
            onClick={() => {
              setIsBusy(true);
              resetGame();
              setIsBusy(false);
              toast.success('Đã bắt đầu ván mới');
            }}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
            title="Reset"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Confirmation Messages */}
      {showConfirmResign && (
        <div className="text-center text-red-400 text-sm">
          Nhấn lại để xác nhận đầu hàng
        </div>
      )}

      {showConfirmDraw && (
        <div className="text-center text-yellow-400 text-sm">
          Nhấn lại để xác nhận đề nghị hòa
        </div>
      )}
    </div>
  );
};

export default GameControls;
