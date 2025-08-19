import React, { useRef, useState } from 'react';
import Chessboard from './chess/Chessboard';
import StockfishEngine, { StockfishEngineRef } from './StockfishEngine';

interface ChessAnalysisProps {
  // Props can be added here if needed
}

const ChessAnalysis: React.FC<ChessAnalysisProps> = () => {
  // Reference to the Stockfish engine
  const engineRef = useRef<StockfishEngineRef>(null);

  // States for the analysis
  const [showEngine, setShowEngine] = useState(false);
  const [evaluation, setEvaluation] = useState<string | null>(null);
  const [bestMove, setBestMove] = useState<string | null>(null);

  // Function to start analysis
  const startAnalysis = (fen: string) => {
    if (engineRef.current) {
      engineRef.current.analyzePosition(fen);
    }
  };

  // Function to toggle the engine panel
  const toggleEngine = () => {
    setShowEngine((prev) => !prev);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div>
        <Chessboard />

        <div className="mt-4 flex justify-between items-center">
          <button
            onClick={toggleEngine}
            className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded text-sm flex items-center"
          >
            <span className="mr-2">💻</span>
            {showEngine ? 'Hide Engine Analysis' : 'Show Engine Analysis'}
          </button>

          {evaluation && (
            <div className="text-sm font-mono bg-gray-100 px-3 py-1 rounded">
              Evaluation:{' '}
              <span
                className={
                  evaluation.startsWith('+') ? 'text-green-600' : 'text-red-600'
                }
              >
                {evaluation}
              </span>
            </div>
          )}
        </div>
      </div>

      {showEngine && (
        <div className="w-full lg:w-96">
          <StockfishEngine
            ref={engineRef}
            onEvaluation={setEvaluation}
            onBestMove={setBestMove}
            depth={18}
          />

          {bestMove && (
            <div className="mt-4 p-3 bg-gray-100 rounded">
              <div className="text-sm font-medium mb-1">Recommended Move</div>
              <div className="font-mono text-lg">{bestMove}</div>
              <button
                className="mt-2 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                onClick={() => {
                  // Implement making the move on the board
                  console.log('Making move:', bestMove);
                }}
              >
                Make Move
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChessAnalysis;
