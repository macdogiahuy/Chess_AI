import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useGameContext } from '../../contexts/GameContext';
import { useSettings } from '../../contexts/SettingsContext';

// Simple icon components using Unicode
const Icons = {
  Bot: ({ className }: { className?: string }) => (
    <span className={className}>🤖</span>
  ),
  Brain: () => <span>🧠</span>,
  Pause: () => <span>⏸️</span>,
  Play: () => <span>▶️</span>,
  Target: () => <span>🎯</span>,
  X: () => <span>✕</span>,
  Zap: () => <span>⚡</span>,
};

interface AIPlayerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AILevel {
  id: string;
  name: string;
  depth: number;
  timeLimit: number;
  description: string;
}

const AILevels: AILevel[] = [
  {
    id: 'beginner',
    name: 'Người mới',
    depth: 1,
    timeLimit: 1000,
    description: 'Phù hợp cho người mới chơi',
  },
  {
    id: 'intermediate',
    name: 'Trung bình',
    depth: 3,
    timeLimit: 2000,
    description: 'Trình độ trung bình',
  },
  {
    id: 'advanced',
    name: 'Nâng cao',
    depth: 5,
    timeLimit: 3000,
    description: 'Thách thức cho người chơi có kinh nghiệm',
  },
  {
    id: 'expert',
    name: 'Chuyên gia',
    depth: 8,
    timeLimit: 5000,
    description: 'Trình độ cao, khó đánh bại',
  },
  {
    id: 'master',
    name: 'Bậc thầy',
    depth: 12,
    timeLimit: 8000,
    description: 'Trình độ bậc thầy, rất khó',
  },
];

const AIPlayer: React.FC<AIPlayerProps> = ({ isOpen, onClose }) => {
  const { state, dispatch } = useGameContext();
  const { settings } = useSettings();
  const [selectedLevel, setSelectedLevel] = useState<AILevel>(AILevels[1]);
  const [isAITurn, setIsAITurn] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [aiColor, setAIColor] = useState<'w' | 'b'>('b');
  const [showThinking, setShowThinking] = useState(false);
  const stockfishRef = useRef<any>(null);

  // Initialize Stockfish
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).Stockfish) {
      stockfishRef.current = new (window as any).Stockfish();
      stockfishRef.current.onmessage = handleStockfishMessage;
    }
  }, []);

  // Check if it's AI's turn
  useEffect(() => {
    if (
      state.status === 'ongoing' &&
      state.currentTurn === aiColor &&
      isAITurn
    ) {
      makeAIMove();
    }
  }, [state.currentTurn, aiColor, isAITurn, state.status]);

  const handleStockfishMessage = (event: MessageEvent) => {
    const message = event.data;

    if (message.startsWith('bestmove')) {
      const move = message.split(' ')[1];
      if (move && move !== '(none)') {
        executeAIMove(move);
      }
      setIsThinking(false);
      setShowThinking(false);
    }
  };

  const executeAIMove = (move: string) => {
    const from = move.substring(0, 2) as any;
    const to = move.substring(2, 4) as any;

    // Find valid moves for the current position
    const validMoves = getValidMoves(from);

    if (validMoves.includes(to)) {
      dispatch({
        type: 'MAKE_MOVE',
        payload: { from, to },
      });

      if (settings.enableSound && settings.moveSound) {
        playMoveSound();
      }

      toast.success(`AI đã đi: ${from} → ${to}`);
    }
  };

  const getValidMoves = (from: string) => {
    // This is a simplified version - in a real implementation,
    // you would use chess.js to get valid moves
    const allSquares = [
      'a1',
      'a2',
      'a3',
      'a4',
      'a5',
      'a6',
      'a7',
      'a8',
      'b1',
      'b2',
      'b3',
      'b4',
      'b5',
      'b6',
      'b7',
      'b8',
      'c1',
      'c2',
      'c3',
      'c4',
      'c5',
      'c6',
      'c7',
      'c8',
      'd1',
      'd2',
      'd3',
      'd4',
      'd5',
      'd6',
      'd7',
      'd8',
      'e1',
      'e2',
      'e3',
      'e4',
      'e5',
      'e6',
      'e7',
      'e8',
      'f1',
      'f2',
      'f3',
      'f4',
      'f5',
      'f6',
      'f7',
      'f8',
      'g1',
      'g2',
      'g3',
      'g4',
      'g5',
      'g6',
      'g7',
      'g8',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'h7',
      'h8',
    ];

    // Return all squares as valid moves for simplicity
    // In reality, this should be calculated based on chess rules
    return allSquares.filter((square) => square !== from);
  };

  const makeAIMove = () => {
    if (!stockfishRef.current || isThinking) return;

    setIsThinking(true);
    setShowThinking(true);

    // Get current position in FEN format
    const fen = getCurrentFEN();

    // Configure Stockfish
    stockfishRef.current.postMessage('uci');
    stockfishRef.current.postMessage('isready');
    stockfishRef.current.postMessage(`position fen ${fen}`);
    stockfishRef.current.postMessage(
      `go depth ${selectedLevel.depth} movetime ${selectedLevel.timeLimit}`,
    );
  };

  const getCurrentFEN = () => {
    // This is a simplified FEN generation
    // In a real implementation, you would generate FEN from the current board state
    return 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  };

  const playMoveSound = () => {
    // Play move sound effect
    const audio = new Audio('/sounds/move.mp3');
    audio.play().catch(() => {
      // Ignore audio errors
    });
  };

  const startAIGame = () => {
    dispatch({ type: 'RESET_GAME' });
    setIsAITurn(true);
    toast.success(`Bắt đầu chơi với AI (${selectedLevel.name})`);
    onClose();
  };

  const stopAIGame = () => {
    setIsAITurn(false);
    setIsThinking(false);
    setShowThinking(false);
    toast.success('Đã dừng chơi với AI');
  };

  const handleLevelChange = (level: AILevel) => {
    setSelectedLevel(level);
    toast.success(`Đã chọn độ khó: ${level.name}`);
  };

  const handleColorChange = (color: 'w' | 'b') => {
    setAIColor(color);
    toast.success(`AI sẽ chơi màu ${color === 'w' ? 'trắng' : 'đen'}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <Icons.Bot className="text-blue-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Chơi với AI
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <Icons.X />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* AI Level Selection */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Chọn độ khó
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {AILevels.map((level) => (
                <button
                  key={level.id}
                  onClick={() => handleLevelChange(level)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    selectedLevel.id === level.id
                      ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {level.name}
                    </span>
                    <div className="flex items-center space-x-1">
                      <span className="text-blue-600">
                        <Icons.Brain />
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {level.depth}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {level.description}
                  </p>
                  <div className="mt-2 flex items-center text-xs text-gray-500 dark:text-gray-400">
                    <span className="mr-1">
                      <Icons.Zap />
                    </span>
                    Thời gian suy nghĩ: {level.timeLimit}ms
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* AI Color Selection */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              AI chơi màu
            </h3>
            <div className="flex space-x-4">
              <button
                onClick={() => handleColorChange('b')}
                className={`flex items-center px-4 py-2 rounded-lg border-2 transition-all ${
                  aiColor === 'b'
                    ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                }`}
              >
                <div className="w-6 h-6 bg-gray-800 rounded mr-2"></div>
                <span className="text-gray-900 dark:text-white">Đen</span>
              </button>
              <button
                onClick={() => handleColorChange('w')}
                className={`flex items-center px-4 py-2 rounded-lg border-2 transition-all ${
                  aiColor === 'w'
                    ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                }`}
              >
                <div className="w-6 h-6 bg-white border border-gray-300 rounded mr-2"></div>
                <span className="text-gray-900 dark:text-white">Trắng</span>
              </button>
            </div>
          </div>

          {/* Current Game Status */}
          {isAITurn && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Icons.Bot className="text-blue-600 mr-2" />
                  <span className="text-blue-900 dark:text-blue-100 font-medium">
                    Đang chơi với AI ({selectedLevel.name})
                  </span>
                </div>
                {isThinking && (
                  <div className="flex items-center text-blue-600">
                    <span className="animate-spin mr-2">
                      <Icons.Target />
                    </span>
                    <span className="text-sm">AI đang suy nghĩ...</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI Statistics */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Thống kê AI
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">0</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Thắng
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">0</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Thua
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">0</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Hòa
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">0</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Tổng
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700">
          {isAITurn ? (
            <button
              onClick={stopAIGame}
              className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              <span className="mr-2">
                <Icons.Pause />
              </span>
              Dừng chơi với AI
            </button>
          ) : (
            <button
              onClick={startAIGame}
              className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              <span className="mr-2">
                <Icons.Play />
              </span>
              Bắt đầu chơi với AI
            </button>
          )}

          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>

      {/* Thinking Overlay */}
      {showThinking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 flex items-center space-x-4">
            <span className="animate-spin text-blue-600">
              <Icons.Target />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                AI đang suy nghĩ...
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Độ sâu: {selectedLevel.depth} | Thời gian:{' '}
                {selectedLevel.timeLimit}ms
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIPlayer;
