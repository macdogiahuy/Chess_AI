import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

interface StockfishEngineProps {
  onBestMove?: (move: string) => void;
  onEvaluation?: (evaluation: string) => void;
  depth?: number;
}

export interface StockfishEngineRef {
  analyzePosition: (fen: string) => void;
  stopAnalysis: () => void;
  isReady: boolean;
}

const StockfishEngine = forwardRef<StockfishEngineRef, StockfishEngineProps>(
  ({ onBestMove, onEvaluation, depth = 15 }, ref) => {
    const [engineStatus, setEngineStatus] = useState<string>('Not loaded');
    const [engineOutput, setEngineOutput] = useState<string[]>([]);
    const workerRef = useRef<Worker | null>(null);
    const isReady = engineStatus === 'Ready';

    // Expose methods to parent components
    useImperativeHandle(ref, () => ({
      analyzePosition: (fen: string) => {
        if (workerRef.current && isReady) {
          workerRef.current.postMessage(`position fen ${fen}`);
          workerRef.current.postMessage(`go depth ${depth}`);
        }
      },
      stopAnalysis: () => {
        if (workerRef.current) {
          workerRef.current.postMessage('stop');
        }
      },
      isReady,
    }));

    useEffect(() => {
      // Initialize the Stockfish worker using the original stockfish.js file
      const stockfishWorker = new Worker('/stockfish/stockfish.js');
      workerRef.current = stockfishWorker;

      // Handle messages from the worker
      stockfishWorker.onmessage = (e) => {
        const message = e.data;

        if (message === 'engine_loading') {
          setEngineStatus('Loading...');
          console.log('Stockfish: Engine loading');
        } else if (message === 'engine_loaded') {
          setEngineStatus('Ready');
          console.log('Stockfish: Engine loaded successfully');
        } else if (message === 'engine_not_loaded') {
          setEngineStatus('Not loaded');
          console.error('Stockfish: Engine failed to load');
        } else if (message === 'engine_initializing') {
          setEngineStatus('Initializing...');
          console.log('Stockfish: Engine initializing');
        } else if (message === 'engine_already_loaded') {
          setEngineStatus('Ready');
          console.log('Stockfish: Engine already loaded');
        } else if (message.startsWith('Error:')) {
          setEngineStatus(`Error: ${message.substring(6)}`);
          console.error(`Stockfish error: ${message}`);
        } else {
          // Handle regular engine output
          setEngineOutput((prev) => [...prev, message].slice(-20)); // Keep last 20 messages

          // Parse best move
          if (message.startsWith('bestmove')) {
            const bestMove = message.split(' ')[1];
            onBestMove && onBestMove(bestMove);
          }

          // Parse evaluation score
          if (message.includes('score cp')) {
            const scoreMatch = message.match(/score cp (-?\d+)/);
            if (scoreMatch && scoreMatch[1]) {
              const score = parseInt(scoreMatch[1]) / 100; // Convert centipawns to pawns
              onEvaluation && onEvaluation(`${score > 0 ? '+' : ''}${score}`);
            }
          }

          // Parse mate score
          if (message.includes('score mate')) {
            const mateMatch = message.match(/score mate (-?\d+)/);
            if (mateMatch && mateMatch[1]) {
              onEvaluation && onEvaluation(`Mate in ${mateMatch[1]}`);
            }
          }
        }
      };

      // Initialize the engine
      console.log('Stockfish: Sending init message to worker');
      stockfishWorker.postMessage('init');

      stockfishWorker.onerror = (error) => {
        console.error('Stockfish worker error:', error);
        setEngineStatus(`Worker Error: ${error.message || 'Unknown error'}`);
      };

      // Cleanup function
      return () => {
        if (workerRef.current) {
          workerRef.current.postMessage('quit');
          workerRef.current.terminate();
        }
      };
    }, [onBestMove, onEvaluation, depth]);

    return (
      <div className="p-4 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Chess Engine</h2>

        <div className="mb-4">
          <div className="text-sm font-medium text-gray-500 mb-1">Status</div>
          <div
            className={`text-sm ${
              isReady ? 'text-green-500' : 'text-gray-700'
            }`}
          >
            {engineStatus}
          </div>
        </div>

        <div className="mt-4">
          <div className="text-sm font-medium text-gray-500 mb-1">
            Engine Output
          </div>
          <div className="bg-gray-100 p-3 rounded h-40 overflow-y-auto font-mono text-xs">
            {engineOutput.length === 0 ? (
              <p className="text-gray-500">No output yet</p>
            ) : (
              engineOutput.map((line, i) => (
                <div key={i} className="mb-1">
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  },
);

// Export the custom hook to use with the engine
export const useStockfishEngine = () => {
  const engineRef = useRef<StockfishEngineRef | null>(null);

  const [bestMove, setBestMove] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<string | null>(null);

  return {
    engineRef,
    bestMove,
    evaluation,
    setBestMove,
    setEvaluation,
    analyzePosition: (fen: string) => engineRef.current?.analyzePosition(fen),
    stopAnalysis: () => engineRef.current?.stopAnalysis(),
  };
};

export default StockfishEngine;
