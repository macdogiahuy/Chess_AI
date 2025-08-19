/**
 * Types for Stockfish integration
 */

export interface StockfishOptions {
  depth?: number; // Depth of search (default: 15)
  multiPv?: number; // Number of alternative lines to return (default: 1)
  threads?: number; // Number of CPU threads to use (default: 1)
  hashSize?: number; // Size of hash table in MB (default: 16)
  skill?: number; // Skill level (0-20), 0 is weakest, 20 is full strength
  contempt?: number; // Contempt value for evaluation (-100 to 100)
  showWDL?: boolean; // Show Win/Draw/Loss statistics
}

export interface StockfishEvaluation {
  depth: number; // Depth reached
  multipv?: number; // Line number (when multiPv > 1)
  score: {
    type: 'cp' | 'mate'; // Centipawns or mate in X
    value: number; // Value (+ is good for white, - is good for black)
  };
  pv: string[]; // Principal variation (best line)
  wdl?: {
    // Win/Draw/Loss probability (per mille)
    win: number; // Probability of win in per mille (0-1000)
    draw: number; // Probability of draw in per mille (0-1000)
    loss: number; // Probability of loss in per mille (0-1000)
  };
  bestMove?: string; // Best move in UCI notation (e.g. "e2e4")
  fen?: string; // Current position in FEN notation
}

export interface StockfishWorkerMessage {
  type: 'bestmove' | 'evaluation' | 'ready' | 'error';
  data: any;
}
