import { StockfishEvaluation, StockfishOptions } from '../types/stockfish';

/**
 * Stockfish service - handles communication with Stockfish chess engine
 */
class StockfishService {
  private worker: Worker | null = null;
  private isReady = false;
  private evalCallback: ((evaluation: StockfishEvaluation) => void) | null =
    null;
  private bestMoveCallback: ((bestMove: string) => void) | null = null;

  /**
   * Initialize Stockfish engine
   * @returns Promise that resolves when Stockfish is ready
   */
  public init(): Promise<boolean> {
    if (typeof window === 'undefined' || !window.Worker) {
      console.error('Web Workers not supported in this environment');
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      try {
        // Initialize Worker with our Stockfish wrapper
        this.worker = new Worker('/stockfish/stockfish.js');

        // Set up message handler
        this.setupMessageHandler();

        // Initialize engine
        this.worker.postMessage('init');

        // Set a timeout just in case
        setTimeout(() => {
          if (!this.isReady) {
            console.warn('Stockfish initialization timed out');
            resolve(false);
          }
        }, 5000);
      } catch (error) {
        console.error('Failed to initialize Stockfish:', error);
        resolve(false);
      }
    });
  }

  /**
   * Set up the message handler for Stockfish worker
   */
  private setupMessageHandler() {
    if (!this.worker) return;

    this.worker.onmessage = (e) => {
      const message = e.data as string;

      // Handle "bestmove" messages
      if (message.startsWith('bestmove')) {
        const bestMove = message.split(' ')[1];
        if (this.bestMoveCallback) {
          this.bestMoveCallback(bestMove);
        }
      }
      // Handle evaluation info
      else if (message.includes('info depth') && message.includes('score')) {
        try {
          const evaluation = this.parseEvaluation(message);
          if (this.evalCallback) {
            this.evalCallback(evaluation);
          }
        } catch (error) {
          console.error('Error parsing evaluation:', error);
        }
      }
      // Handle readyok message
      else if (message === 'readyok') {
        this.isReady = true;
        console.log('Stockfish engine is ready');
      }
      // Handle engine loading message
      else if (message === 'engine_loading') {
        console.log('Stockfish WASM is loading...');
      }
    };
  }

  /**
   * Parse Stockfish evaluation from UCI output
   */
  private parseEvaluation(info: string): StockfishEvaluation {
    const parts = info.split(' ');

    // Default values
    const evaluation: StockfishEvaluation = {
      depth: 0,
      score: { type: 'cp', value: 0 },
      pv: [],
    };

    // Parse depth
    const depthIndex = parts.indexOf('depth');
    if (depthIndex >= 0 && depthIndex + 1 < parts.length) {
      evaluation.depth = parseInt(parts[depthIndex + 1], 10);
    }

    // Parse multipv if available
    const multipvIndex = parts.indexOf('multipv');
    if (multipvIndex >= 0 && multipvIndex + 1 < parts.length) {
      evaluation.multipv = parseInt(parts[multipvIndex + 1], 10);
    }

    // Parse score
    const scoreIndex = parts.indexOf('score');
    if (scoreIndex >= 0 && scoreIndex + 2 < parts.length) {
      const scoreType = parts[scoreIndex + 1] as 'cp' | 'mate';
      const scoreValue = parseInt(parts[scoreIndex + 2], 10);

      evaluation.score = {
        type: scoreType,
        value: scoreValue,
      };
    }

    // Parse principal variation
    const pvIndex = parts.indexOf('pv');
    if (pvIndex >= 0 && pvIndex + 1 < parts.length) {
      // Take moves until the next keyword
      let i = pvIndex + 1;
      while (
        i < parts.length &&
        !parts[i].includes(' ') &&
        parts[i].length > 0
      ) {
        evaluation.pv.push(parts[i]);
        i++;
      }
    }

    // Parse WDL if available (Win/Draw/Loss)
    const wdlIndex = parts.indexOf('wdl');
    if (wdlIndex >= 0 && wdlIndex + 3 < parts.length) {
      evaluation.wdl = {
        win: parseInt(parts[wdlIndex + 1], 10),
        draw: parseInt(parts[wdlIndex + 2], 10),
        loss: parseInt(parts[wdlIndex + 3], 10),
      };
    }

    return evaluation;
  }

  /**
   * Set the position from FEN
   * @param fen - Position in Forsyth-Edwards Notation
   */
  public setPosition(fen: string): void {
    if (!this.worker || !this.isReady) return;

    this.worker.postMessage(`position fen ${fen}`);
  }

  /**
   * Start analysis of the current position
   * @param options - Analysis options
   * @param evalCallback - Callback for evaluation updates
   */
  public analyze(
    options: StockfishOptions = {},
    evalCallback: (evaluation: StockfishEvaluation) => void,
  ): void {
    if (!this.worker || !this.isReady) return;

    this.evalCallback = evalCallback;

    // Set options
    const depth = options.depth || 15;
    const multiPv = options.multiPv || 1;

    // Configure Stockfish
    if (options.threads) {
      this.worker.postMessage(
        `setoption name Threads value ${options.threads}`,
      );
    }

    if (options.hashSize) {
      this.worker.postMessage(`setoption name Hash value ${options.hashSize}`);
    }

    if (options.skill !== undefined) {
      this.worker.postMessage(
        `setoption name Skill Level value ${options.skill}`,
      );
    }

    if (options.contempt !== undefined) {
      this.worker.postMessage(
        `setoption name Contempt value ${options.contempt}`,
      );
    }

    if (options.showWDL) {
      this.worker.postMessage(`setoption name UCI_ShowWDL value true`);
    }

    // Start analysis
    this.worker.postMessage(`setoption name MultiPV value ${multiPv}`);
    this.worker.postMessage(`go depth ${depth}`);
  }

  /**
   * Find the best move for the current position
   * @param options - Analysis options
   * @param moveCallback - Callback when best move is found
   */
  public findBestMove(
    options: StockfishOptions = {},
    moveCallback: (bestMove: string) => void,
  ): void {
    if (!this.worker || !this.isReady) return;

    this.bestMoveCallback = moveCallback;

    // Set options
    const depth = options.depth || 15;

    // Configure Stockfish (similar to analyze)
    if (options.threads) {
      this.worker.postMessage(
        `setoption name Threads value ${options.threads}`,
      );
    }

    if (options.hashSize) {
      this.worker.postMessage(`setoption name Hash value ${options.hashSize}`);
    }

    if (options.skill !== undefined) {
      this.worker.postMessage(
        `setoption name Skill Level value ${options.skill}`,
      );
    }

    // Start search for best move
    this.worker.postMessage(`go depth ${depth}`);
  }

  /**
   * Stop the current analysis or search
   */
  public stop(): void {
    if (!this.worker || !this.isReady) return;

    this.worker.postMessage('stop');
  }

  /**
   * Clean up resources
   */
  public dispose(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }

    this.isReady = false;
    this.evalCallback = null;
    this.bestMoveCallback = null;
  }
}

// Create singleton instance
export const stockfishService = new StockfishService();

export default stockfishService;
