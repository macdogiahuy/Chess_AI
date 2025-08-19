import { Chess } from 'chess.js';
import React, { useEffect, useMemo, useState } from 'react';
import { useGameContext } from '../contexts/GameContext';
import stockfishService from '../services/stockfishService';
import { StockfishEvaluation } from '../types/stockfish';

interface PgnViewerProps {
  initialPgn?: string;
}

const PgnViewer: React.FC<PgnViewerProps> = ({ initialPgn = '' }) => {
  const [pgn, setPgn] = useState<string>(initialPgn);
  const [gameMoves, setGameMoves] = useState<string[]>([]);
  const [currentMoveIndex, setCurrentMoveIndex] = useState<number>(-1);
  const [analysis, setAnalysis] = useState<StockfishEvaluation | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [pgnInfo, setPgnInfo] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const { dispatch } = useGameContext();

  // Create a separate chess instance for PGN parsing
  const pgnChess = useMemo(() => new Chess(), []);

  // Initialize Stockfish when component mounts
  useEffect(() => {
    const initEngine = async () => {
      await stockfishService.init();
    };

    initEngine();

    return () => {
      stockfishService.dispose();
    };
  }, []);

  // Parse PGN when it changes
  useEffect(() => {
    if (!pgn.trim()) return;

    try {
      // Reset the chess instance
      pgnChess.reset();

      // Load the PGN
      pgnChess.loadPgn(pgn);

      // Extract game info
      const info: Record<string, string> = {};
      const header = pgnChess.header();
      Object.keys(header).forEach((key) => {
        if (header[key] !== null) {
          info[key] = header[key] as string;
        }
      });
      setPgnInfo(info);

      // Extract moves
      const history = pgnChess.history({ verbose: true });
      const movesSan = history.map((move) => move.san);
      setGameMoves(movesSan);

      // Reset current move
      setCurrentMoveIndex(-1);

      // Reset error
      setError(null);
    } catch (err) {
      setError(
        `Invalid PGN format: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      setGameMoves([]);
      setPgnInfo({});
    }
  }, [pgn, pgnChess]);

  // Navigate to a specific move
  const goToMove = (index: number) => {
    if (index < -1 || index >= gameMoves.length) return;

    try {
      // Reset to initial position
      pgnChess.reset();

      // Apply moves up to the desired index
      const history = pgnChess.history({ verbose: true });
      for (let i = 0; i <= index; i++) {
        pgnChess.move(history[i]);
      }

      // Update board through GameContext
      const pieces = pgnChess
        .board()
        .flat()
        .filter(Boolean)
        .map((square: any) => ({
          type: square.type,
          color: square.color,
          square: square.square,
        }));

      dispatch({ type: 'UPDATE_PIECES', payload: pieces });

      // Update current move index
      setCurrentMoveIndex(index);

      // If analyzing, update the analysis for this position
      if (isAnalyzing) {
        analyzePosition(pgnChess.fen());
      }
    } catch (err) {
      setError(
        `Error navigating to move: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  };

  // Go to next move
  const nextMove = () => {
    goToMove(currentMoveIndex + 1);
  };

  // Go to previous move
  const prevMove = () => {
    goToMove(currentMoveIndex - 1);
  };

  // Go to first move
  const firstMove = () => {
    goToMove(-1);
  };

  // Go to last move
  const lastMove = () => {
    goToMove(gameMoves.length - 1);
  };

  // Handle PGN input change
  const handlePgnChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPgn(e.target.value);
  };

  // Analyze the current position
  const analyzePosition = (fen: string) => {
    setIsAnalyzing(true);
    stockfishService.setPosition(fen);
    stockfishService.analyze(
      {
        depth: 15,
        multiPv: 1,
        showWDL: true,
      },
      (evaluation) => {
        setAnalysis(evaluation);
      },
    );
  };

  // Toggle analysis
  const toggleAnalysis = () => {
    if (isAnalyzing) {
      stockfishService.stop();
      setIsAnalyzing(false);
      setAnalysis(null);
    } else {
      // Get current position FEN
      const fen = pgnChess.fen();
      analyzePosition(fen);
    }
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

  // Format the move display
  const formatMoveNumber = (index: number): string => {
    const moveNumber = Math.floor(index / 2) + 1;
    const isWhiteMove = index % 2 === 0;
    return isWhiteMove ? `${moveNumber}.` : '';
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">PGN Viewer & Analyzer</h2>

      {error && (
        <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>
      )}

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">
          PGN Input:
          <textarea
            value={pgn}
            onChange={handlePgnChange}
            className="w-full p-2 border border-gray-300 rounded mt-1 font-mono text-sm"
            rows={6}
            placeholder="Paste PGN here..."
          />
        </label>
      </div>

      {Object.keys(pgnInfo).length > 0 && (
        <div className="mb-4 p-3 border border-gray-200 rounded bg-gray-50">
          <h3 className="font-medium mb-2">Game Information</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {Object.entries(pgnInfo).map(([key, value]) => (
              <div key={key} className="col-span-1">
                <span className="font-medium">{key}: </span>
                <span>{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {gameMoves.length > 0 && (
        <>
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <h3 className="font-medium">Moves</h3>
              <div className="flex space-x-2">
                <button
                  onClick={firstMove}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                  title="First move"
                >
                  ⏮
                </button>
                <button
                  onClick={prevMove}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                  title="Previous move"
                >
                  ◀
                </button>
                <button
                  onClick={nextMove}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                  title="Next move"
                >
                  ▶
                </button>
                <button
                  onClick={lastMove}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                  title="Last move"
                >
                  ⏭
                </button>
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto p-3 border border-gray-200 rounded">
              <div className="flex flex-wrap gap-2">
                {gameMoves.map((move, index) => (
                  <React.Fragment key={index}>
                    {index % 2 === 0 && (
                      <span className="text-gray-500">
                        {formatMoveNumber(index)}
                      </span>
                    )}
                    <span
                      className={`cursor-pointer px-1 rounded ${
                        index === currentMoveIndex
                          ? 'bg-blue-500 text-white'
                          : 'hover:bg-gray-200'
                      }`}
                      onClick={() => goToMove(index)}
                    >
                      {move}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-4">
            <button
              onClick={toggleAnalysis}
              className={`px-4 py-2 rounded text-white ${
                isAnalyzing
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              {isAnalyzing ? 'Stop Analysis' : 'Analyze Position'}
            </button>
          </div>

          {analysis && (
            <div className="p-3 border border-gray-200 rounded bg-gray-50">
              <h3 className="font-medium mb-2">Stockfish Analysis</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="font-medium">Depth:</div>
                <div>{analysis.depth}</div>

                <div className="font-medium">Evaluation:</div>
                <div>{formatEvaluation(analysis)}</div>

                {analysis.wdl && (
                  <>
                    <div className="font-medium">Win/Draw/Loss:</div>
                    <div>
                      W: {Math.round((analysis.wdl.win / 1000) * 100)}% D:{' '}
                      {Math.round((analysis.wdl.draw / 1000) * 100)}% L:{' '}
                      {Math.round((analysis.wdl.loss / 1000) * 100)}%
                    </div>
                  </>
                )}

                <div className="font-medium">Best Line:</div>
                <div className="overflow-x-auto">
                  {analysis.pv.slice(0, 5).join(' ')}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PgnViewer;
