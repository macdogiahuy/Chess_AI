import { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import './App.css';
import Chessboard from './components/Chessboard';
import { resetGame } from './utils/chessLogic';

function App() {
  const [gameCount, setGameCount] = useState(0);
  const [botMessage, setBotMessage] = useState<string | null>("You took down our rook and downed some carrot!");
  const [currentPlayerName] = useState('Guest' + Math.floor(Math.random() * 10000000000));
  const [currentPlayerRating] = useState(400);
  const [openingName] = useState("Queen's Pawn Opening: Horwitz Defense");
  
  const handleReset = () => {
    resetGame();
    setGameCount((prev) => prev + 1);
    setBotMessage("New game started! Make your move.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-900 flex">
      {/* Sidebar */}
      <div className="w-48 bg-purple-950 text-white flex flex-col">
        <div className="p-4 border-b border-purple-800">
          <img src="/img/chess-logo.png" alt="Chess Logo" className="h-8" />
        </div>
        
        <div className="py-4">
          <a href="#" className="flex items-center px-4 py-2 text-white hover:bg-purple-800">
            <span className="mr-3">♟️</span>
            <span>Chơi</span>
          </a>
          <a href="#" className="flex items-center px-4 py-2 text-white hover:bg-purple-800">
            <span className="mr-3">🎯</span>
            <span>Câu đố</span>
          </a>
          <a href="#" className="flex items-center px-4 py-2 text-white hover:bg-purple-800">
            <span className="mr-3">📚</span>
            <span>Học</span>
          </a>
          <a href="#" className="flex items-center px-4 py-2 text-white hover:bg-purple-800">
            <span className="mr-3">👁️</span>
            <span>Theo dõi</span>
          </a>
          <a href="#" className="flex items-center px-4 py-2 text-white hover:bg-purple-800">
            <span className="mr-3">📰</span>
            <span>Tin tức</span>
          </a>
          <a href="#" className="flex items-center px-4 py-2 text-white hover:bg-purple-800">
            <span className="mr-3">👥</span>
            <span>Cộng đồng</span>
          </a>
        </div>
        
        <div className="mt-auto">
          <div className="p-4">
            <button className="w-full py-2 bg-green-600 hover:bg-green-700 rounded text-white font-medium">
              Đăng ký
            </button>
          </div>
          <div className="p-4 border-t border-purple-800">
            <button className="w-full py-2 text-white hover:bg-purple-800 rounded">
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
              <span className="text-white font-semibold mr-1">Kebab</span>
              <span className="text-gray-300">(300)</span>
            </div>
            <div className="flex">
              <span className="text-white mx-1">♙♙♙♙</span>
              <span className="text-white mx-1">♞♞</span>
              <span className="text-white mx-1">♜</span>
            </div>
          </div>
          <div>
            <button className="text-gray-300 hover:text-white">
              <span>⚙️</span>
            </button>
          </div>
        </div>

        <div className="flex flex-1">
          <DndProvider backend={HTML5Backend}>
            <div className="flex-1 flex flex-col lg:flex-row">
              <div className="flex-1 p-4">
                {/* Chess board */}
                <Chessboard key={gameCount} />
              </div>
              
              <div className="lg:w-1/3 p-4">
                {/* Bot message */}
                <div className="mb-6 flex">
                  <div className="mr-4">
                    <div className="flex space-x-1">
                      <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-xl">😄</div>
                      <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-xl relative -ml-4">🎮</div>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-lg max-w-xs">
                    <p>{botMessage}</p>
                  </div>
                </div>
                
                {/* Game info */}
                <div className="mb-4">
                  <p className="text-gray-200 font-medium">{openingName}</p>
                  <div className="mt-4 text-gray-200">
                    <div className="grid grid-cols-4 gap-2 mb-2">
                      <span className="col-span-1">18.</span>
                      <span className="col-span-1">♕ xd5+</span>
                      <span className="col-span-1">♔ e8</span>
                      <span className="col-span-1"></span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mb-2">
                      <span className="col-span-1">19.</span>
                      <span className="col-span-1">♕ xb5+</span>
                      <span className="col-span-1">♔ d8</span>
                      <span className="col-span-1"></span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mb-2">
                      <span className="col-span-1">20.</span>
                      <span className="col-span-1">a3</span>
                      <span className="col-span-1">♖ e8</span>
                      <span className="col-span-1"></span>
                    </div>
                  </div>
                </div>
                
                {/* Game controls */}
                <div className="flex justify-between mb-4">
                  <button className="bg-gray-700 p-2 rounded hover:bg-gray-600">
                    <span className="text-white">🏳️</span>
                  </button>
                  <button className="bg-gray-700 p-2 rounded hover:bg-gray-600">
                    <span className="text-white">⟲</span>
                  </button>
                  <button className="bg-gray-700 p-2 rounded hover:bg-gray-600">
                    <span className="text-white">💡</span>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex">
                    <button className="text-gray-300 hover:text-white mr-2">
                      <span>🔗</span>
                    </button>
                    <button className="text-gray-300 hover:text-white mr-2">
                      <span>⬇️</span>
                    </button>
                    <button className="text-gray-300 hover:text-white">
                      <span>⚙️</span>
                    </button>
                  </div>
                  <button 
                    onClick={handleReset} 
                    className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded">
                    Chấp nhận thua
                  </button>
                </div>
              </div>
            </div>
          </DndProvider>
        </div>
        
        {/* Footer */}
        <div className="bg-purple-950 p-2 text-center text-xs text-gray-400">
          <p>Chess App • {new Date().getFullYear()}</p>
        </div>
      </div>
    </div>
  );
}

export default App;
