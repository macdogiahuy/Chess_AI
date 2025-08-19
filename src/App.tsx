import { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Toaster } from 'react-hot-toast';
import './App.css';
import Chessboard from './components/chess/Chessboard';
import TimeControl from './components/chess/TimeControl';
import TimeControlSelector from './components/chess/TimeControlSelector';
import ChessAnalysis from './components/ChessAnalysis';
import DemoPage from './components/DemoPage';
import AIPlayer from './components/game/AIPlayer';
import GameControls from './components/game/GameControls';
import PuzzleContainer from './components/game/puzzle';
import Replay from './components/game/Replay';
import Settings from './components/game/Settings';
import LoginRegister from './components/LoginRegister';
import ChatBox from './components/chess/ChatBox';
import { useSocket } from './contexts/SocketContext';
import { useAuth } from './contexts/AuthContext';
import { useSettings } from './contexts/SettingsContext';
import { useThemeContext } from './contexts/ThemeContext';
import { resetGame } from './utils/chessLogic';

function App() {
  const { isAuthenticated, user } = useAuth();
  const { settings, updateSettings } = useSettings();
  const { theme } = useThemeContext();
  const [gameCount, setGameCount] = useState(0);
  const [botMessage, setBotMessage] = useState<string | null>(
    'Chào mừng bạn đến với ứng dụng cờ vua! Hãy thực hiện nước đi đầu tiên.',
  );
  const openingName = 'Giai đoạn khai cuộc';
  const [currentView, setCurrentView] = useState<
    'chess' | 'analysis' | 'demo' | 'puzzle'
  >('chess');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showReplay, setShowReplay] = useState(false);
  const [showAIPlayer, setShowAIPlayer] = useState(false);
  const { socket, isConnected, joinGame, sendChat } = useSocket();
  const [chatMessages, setChatMessages] = useState<
    { sender: string; text: string; timestamp: number; isSystem?: boolean }[]
  >([]);
  const gameId = 'local-room';

  // Join room and listen chat (simple effect via useState init)
  useState(() => {
    if (isConnected) {
      joinGame(gameId);
      socket?.on('game:chat', (msg: any) => {
        setChatMessages((prev) => [
          ...prev,
          {
            sender: msg.sender || 'Opponent',
            text: msg.message,
            timestamp: Date.now(),
          },
        ]);
      });
    }
    return () => {
      socket?.off?.('game:chat');
    };
  });

  const handleSendChat = (message: string) => {
    setChatMessages((prev) => [
      ...prev,
      { sender: user?.name || 'You', text: message, timestamp: Date.now() },
    ]);
    sendChat(gameId, message);
  };

  const handleReset = () => {
    resetGame();
    setGameCount((prev) => prev + 1);
    setBotMessage('Ván mới đã bắt đầu! Hãy thực hiện nước đi.');
  };

  const handleNewGame = () => {
    handleReset();
  };

  const handleAnalysis = () => {
    setCurrentView('analysis');
  };

  const handleSettings = () => {
    setShowSettings(true);
  };

  const handleShare = () => {
    // TODO: Implement share functionality
    navigator.clipboard.writeText(window.location.href);
  };

  const handleDownload = () => {
    try {
      const pgn = (window as any).chess?.pgn ? (window as any).chess.pgn() : '';
      const blob = new Blob([pgn || ''], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `game_${Date.now()}.pgn`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (_) {}
  };

  const handleHint = () => {
    // Placeholder: show simple toast via botMessage
    setBotMessage('Gợi ý: Hãy phát triển quân và kiểm soát trung tâm.');
  };

  const handleResign = () => {
    // Handled by GameControls component
  };

  const handleDraw = () => {
    // Handled by GameControls component
  };

  const handleFlipBoard = () => {
    updateSettings({ ...settings, flipBoard: !settings.flipBoard });
  };

  const handleToggleSound = () => {
    updateSettings({ ...settings, enableSound: !settings.enableSound });
  };

  const handleTogglePause = () => {
    // TODO: Implement pause functionality
  };

  const handleReplay = () => {
    setShowReplay(true);
  };

  return (
    <div
      className={`min-h-screen flex ${
        theme === 'dark'
          ? 'bg-gray-900'
          : theme === 'wood'
          ? 'bg-amber-100'
          : 'bg-gradient-to-br from-purple-900 via-purple-800 to-purple-900'
      }`}
    >
      <Toaster position="top-right" />
      {/* Sidebar */}
      <div className="w-48 bg-purple-950 text-white flex flex-col">
        <div className="p-4 border-b border-purple-800">
          <h1 className="text-xl font-bold">Chess App</h1>
        </div>

        <div className="py-4">
          <button
            className={`flex items-center px-4 py-2 text-white w-full text-left
                      ${
                        currentView === 'chess'
                          ? 'bg-purple-800'
                          : 'hover:bg-purple-800'
                      }`}
            onClick={() => setCurrentView('chess')}
          >
            <span className="mr-3">♟️</span>
            <span>Chơi</span>
          </button>
          <button
            className={`flex items-center px-4 py-2 text-white w-full text-left
                      ${
                        currentView === 'analysis'
                          ? 'bg-purple-800'
                          : 'hover:bg-purple-800'
                      }`}
            onClick={() => setCurrentView('analysis')}
          >
            <span className="mr-3">🔍</span>
            <span>Phân tích</span>
          </button>
          <button
            className={`flex items-center px-4 py-2 text-white w-full text-left
                      ${
                        currentView === 'puzzle'
                          ? 'bg-purple-800'
                          : 'hover:bg-purple-800'
                      }`}
            onClick={() => setCurrentView('puzzle')}
          >
            <span className="mr-3">🎯</span>
            <span>Câu đố</span>
          </button>
          <button
            className="flex items-center px-4 py-2 text-white hover:bg-purple-800 w-full text-left"
            onClick={() => setShowAIPlayer(true)}
          >
            <span className="mr-3">🤖</span>
            <span>Chơi với AI</span>
          </button>
          <button className="flex items-center px-4 py-2 text-white hover:bg-purple-800 w-full text-left">
            <span className="mr-3">📚</span>
            <span>Học</span>
          </button>
          <button className="flex items-center px-4 py-2 text-white hover:bg-purple-800 w-full text-left">
            <span className="mr-3">👁️</span>
            <span>Theo dõi</span>
          </button>
          <button className="flex items-center px-4 py-2 text-white hover:bg-purple-800 w-full text-left">
            <span className="mr-3">📰</span>
            <span>Tin tức</span>
          </button>
          <button
            className={`flex items-center px-4 py-2 text-white w-full text-left
                      ${
                        currentView === 'demo'
                          ? 'bg-purple-800'
                          : 'hover:bg-purple-800'
                      }`}
            onClick={() => setCurrentView('demo')}
          >
            <span className="mr-3">👨‍💻</span>
            <span>Demo</span>
          </button>
        </div>

        <div className="mt-auto">
          <div className="p-4">
            <button
              className="w-full py-2 bg-green-600 hover:bg-green-700 rounded text-white font-medium"
              onClick={() => setShowLoginModal(true)}
            >
              Đăng ký
            </button>
          </div>
          <div className="p-4 border-t border-purple-800">
            <button
              className="w-full py-2 text-white hover:bg-purple-800 rounded"
              onClick={() => setShowLoginModal(true)}
            >
              Đăng nhập
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-purple-950 p-2 flex justify-between items-center">
          <div className="flex items-center">
            <div className="bg-purple-800 px-3 py-1 rounded flex items-center mr-2">
              <span className="text-white font-semibold mr-1">Player</span>
              <span className="text-gray-300">(1200)</span>
            </div>
            <div className="flex">
              <span className="text-white mx-1">♙♙♙♙</span>
              <span className="text-white mx-1">♞♞</span>
              <span className="text-white mx-1">♜</span>
            </div>
          </div>
          <div>
            <button
              className="text-gray-300 hover:text-white"
              onClick={() => setShowSettings(true)}
            >
              <span>⚙️</span>
            </button>
          </div>
        </div>

        <div className="flex flex-1">
          {currentView === 'chess' ? (
            <DndProvider backend={HTML5Backend}>
              <div className="flex-1 flex flex-col lg:flex-row">
                <div className="flex-1 p-4">
                  {/* Chess board */}
                  <Chessboard key={gameCount} />
                  {/* Clocks */}
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <TimeControl color="w" compact />
                    <div className="flex items-center justify-center">
                      <TimeControlSelector compact />
                    </div>
                    <TimeControl color="b" compact />
                  </div>
                </div>

                <div className="lg:w-1/3 p-4">
                  {/* Bot message */}
                  <div className="mb-6 flex">
                    <div className="mr-4">
                      <div className="flex space-x-1">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-xl">
                          🤖
                        </div>
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded-lg max-w-xs">
                      <p>{botMessage}</p>
                    </div>
                  </div>

                  {/* Game info + Chat */}
                  <div className="mb-4 space-y-3">
                    <p className="text-gray-200 font-medium">{openingName}</p>
                    <div className="mt-4 text-gray-200">
                      <div className="grid grid-cols-4 gap-2 mb-2">
                        <span className="col-span-1">1.</span>
                        <span className="col-span-1">e4</span>
                        <span className="col-span-1">e5</span>
                        <span className="col-span-1"></span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 mb-2">
                        <span className="col-span-1">2.</span>
                        <span className="col-span-1">Nf3</span>
                        <span className="col-span-1">Nc6</span>
                        <span className="col-span-1"></span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 mb-2">
                        <span className="col-span-1">3.</span>
                        <span className="col-span-1">Bc4</span>
                        <span className="col-span-1">...</span>
                        <span className="col-span-1"></span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <ChatBox
                        messages={chatMessages}
                        onSendMessage={handleSendChat}
                        isDisabled={!isConnected}
                      />
                    </div>
                  </div>

                  {/* Game controls */}
                  <GameControls
                    onNewGame={handleNewGame}
                    onAnalysis={handleAnalysis}
                    onSettings={handleSettings}
                    onShare={handleShare}
                    onDownload={handleDownload}
                    onHint={handleHint}
                    onResign={handleResign}
                    onDraw={handleDraw}
                    onFlipBoard={handleFlipBoard}
                    onToggleSound={handleToggleSound}
                    onTogglePause={handleTogglePause}
                    onReplay={handleReplay}
                  />
                </div>
              </div>
            </DndProvider>
          ) : currentView === 'analysis' ? (
            <div className="flex-1 p-4">
              <h2 className="text-2xl font-bold text-white mb-4">
                Phân tích với Stockfish
              </h2>
              <ChessAnalysis />
            </div>
          ) : currentView === 'puzzle' ? (
            <div className="flex-1">
              <PuzzleContainer />
            </div>
          ) : (
            <div className="flex-1">
              <DemoPage />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-purple-950 p-2 text-center text-xs text-gray-400">
          <p>Chess App • {new Date().getFullYear()}</p>
        </div>
      </div>

      {/* Modals */}
      {showLoginModal && (
        <LoginRegister
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
        />
      )}

      {showSettings && (
        <Settings
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showReplay && (
        <Replay isOpen={showReplay} onClose={() => setShowReplay(false)} />
      )}

      {showAIPlayer && (
        <AIPlayer
          isOpen={showAIPlayer}
          onClose={() => setShowAIPlayer(false)}
        />
      )}
    </div>
  );
}

export default App;
