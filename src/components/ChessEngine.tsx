import React, { useEffect, useState } from 'react';
import stockfishService from '../services/stockfishService';
import { StockfishEvaluation } from '../types/stockfish';

/**
 * ChessEngine component demonstrates integration with Stockfish WASM
 */
const ChessEngine: React.FC = () => {
  const [isEngineReady, setIsEngineReady] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<StockfishEvaluation | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fen, setFen] = useState<string>(
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  );

  // Initialize Stockfish when component mounts
  useEffect(() => {
    const initEngine = async () => {
      setLoading(true);
      try {
        const success = await stockfishService.init();
        if (success) {
          setIsEngineReady(true);
          setError(null);
        } else {
          setError('Failed to initialize Stockfish engine');
        }
      } catch (err) {
        setError(`Error: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setLoading(false);
      }
    };

    initEngine();

    // Clean up when component unmounts
    return () => {
      stockfishService.dispose();
    };
  }, []);

  // Handle FEN input change
  const handleFenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFen(e.target.value);
  };

  // Start analysis of the current position
  const analyzePosition = () => {
    if (!isEngineReady) return;

    stockfishService.setPosition(fen);

    stockfishService.analyze(
      {
        depth: 18,
        multiPv: 1,
        showWDL: true,
      },
      (evaluation) => {
        setEvaluation(evaluation);
      },
    );
  };

  // Stop the current analysis
  const stopAnalysis = () => {
    stockfishService.stop();
  };

  // Format evaluation score for display
  const formatEvaluation = (evaluation: StockfishEvaluation | null): string => {
    if (!evaluation) return 'No evaluation';

    if (evaluation.score.type === 'mate') {
      return `Mate in ${Math.abs(evaluation.score.value)}${
        evaluation.score.value > 0 ? ' (White)' : ' (Black)'
      }`;
    }

    // Convert centipawns to pawns (divide by 100)
    const scoreValue = evaluation.score.value / 100;
    return `${scoreValue > 0 ? '+' : ''}${scoreValue.toFixed(2)}`;
  };

  // Format WDL (Win/Draw/Loss) as percentages
  const formatWDL = (evaluation: StockfishEvaluation | null): string => {
    if (!evaluation || !evaluation.wdl) return '';

    const { win, draw, loss } = evaluation.wdl;
    const total = win + draw + loss;

    const winPercent = Math.round((win / total) * 100);
    const drawPercent = Math.round((draw / total) * 100);
    const lossPercent = Math.round((loss / total) * 100);

    return `W: ${winPercent}% D: ${drawPercent}% L: ${lossPercent}%`;
  };

  return (
    <div className="p-4 max-w-md mx-auto bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Stockfish Chess Engine</h2>

      {loading && (
        <div className="text-blue-500 mb-4">
          Initializing Stockfish engine...
        </div>
      )}
      {error && <div className="text-red-500 mb-4">{error}</div>}

      {isEngineReady && (
        <>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              Position (FEN):
              <input
                type="text"
                value={fen}
                onChange={handleFenChange}
                className="w-full p-2 border border-gray-300 rounded mt-1"
                placeholder="Enter FEN position"
              />
            </label>
          </div>

          <div className="flex space-x-2 mb-4">
            <button
              onClick={analyzePosition}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Analyze
            </button>
            <button
              onClick={stopAnalysis}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Stop
            </button>
          </div>

          {evaluation && (
            <div className="mt-4 p-3 border border-gray-200 rounded bg-gray-50">
              <div className="grid grid-cols-2 gap-2">
                <div className="font-medium">Depth:</div>
                <div>{evaluation.depth}</div>

                <div className="font-medium">Evaluation:</div>
                <div>{formatEvaluation(evaluation)}</div>

                {evaluation.wdl && (
                  <>
                    <div className="font-medium">Win/Draw/Loss:</div>
                    <div>{formatWDL(evaluation)}</div>
                  </>
                )}

                <div className="font-medium">Best Line:</div>
                <div className="overflow-x-auto">
                  {evaluation.pv.slice(0, 5).join(' ')}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ChessEngine;
