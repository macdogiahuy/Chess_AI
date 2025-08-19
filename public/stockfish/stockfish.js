// Stockfish.js Worker Wrapper
// This file acts as a bridge between our application and the Stockfish WASM engine

// Variable to store the actual Stockfish WASM engine instance
let stockfish = null;

// Flag to track if engine is ready
let isEngineReady = false;

// Flag to track initialization process
let isInitializing = false;

// Store pending commands that should be executed once the engine is ready
const pendingCommands = [];

// Debug mode for detailed logging
const DEBUG = false;

/**
 * Log debug messages if debug mode is enabled
 * @param {string} message - Message to log
 */
function debugLog(message) {
  if (DEBUG) {
    self.postMessage('debug: ' + message);
  }
}

// Handle messages from the main thread
self.onmessage = function (event) {
  const message = event.data;

  if (message === 'init') {
    // Initialize Stockfish WASM if not already initialized
    if (!stockfish && !isInitializing) {
      initializeEngine();
    } else if (stockfish) {
      // Engine already initialized, just notify
      self.postMessage('engine_already_loaded');

      // If engine is ready but main thread doesn't know, let's confirm
      if (isEngineReady) {
        self.postMessage('readyok');
      }
    } else {
      // Engine is in the process of initializing
      self.postMessage('engine_initializing');
    }
  } else if (message === 'isready') {
    // Special handling for isready command
    if (stockfish && isEngineReady) {
      self.postMessage('readyok');
    } else if (stockfish) {
      stockfish.postMessage('isready');
    } else {
      self.postMessage('engine_not_loaded');
    }
  } else if (stockfish) {
    // If engine is ready, send command directly
    if (isEngineReady) {
      debugLog(`Sending command: ${message}`);
      stockfish.postMessage(message);
    } else {
      // Otherwise queue the command
      debugLog(`Queueing command: ${message}`);
      pendingCommands.push(message);
    }
  } else {
    // If someone tries to send commands before init, queue them
    pendingCommands.push(message);
    // And tell them engine isn't loaded yet
    self.postMessage('engine_not_loaded');
  }
};

/**
 * Initialize the Stockfish WASM engine
 */
function initializeEngine() {
  isInitializing = true;
  self.postMessage('engine_loading');
  debugLog('Starting engine initialization');

  try {
    // Load the Stockfish WASM script with timeout
    const scriptLoadTimeout = setTimeout(() => {
      isInitializing = false;
      self.postMessage('Error: Stockfish WASM script load timeout');
    }, 10000); // 10 second timeout

    // Load the Stockfish WASM script
    importScripts('./sf171-79.js');
    clearTimeout(scriptLoadTimeout);
    debugLog('Script loaded successfully');

    // Initialize the WASM module with timeout
    const wasmLoadTimeout = setTimeout(() => {
      isInitializing = false;
      self.postMessage('Error: Stockfish WASM initialization timeout');
    }, 15000); // 15 second timeout

    // Initialize the WASM module
    Stockfish()
      .then((sf) => {
        clearTimeout(wasmLoadTimeout);
        stockfish = sf;
        debugLog('WASM module initialized successfully');

        // Configure output handler to relay information back to main thread
        stockfish.addMessageListener = function (callback) {
          this.listen = callback;
        };

        stockfish.addMessageListener((line) => {
          self.postMessage(line);
          debugLog(`Engine output: ${line}`);

          // When engine signals it's ready, process any pending commands
          if (line === 'readyok') {
            isEngineReady = true;
            debugLog('Engine is ready, processing pending commands');
            processPendingCommands();
          }
        });

        // Set up error handler
        stockfish.onError = (error) => {
          self.postMessage('Error: ' + error);
          debugLog(`Engine error: ${error}`);
        };

        // Initialize the engine with UCI protocol
        debugLog('Sending UCI initialization commands');
        stockfish.postMessage('uci');
        stockfish.postMessage('isready');

        // Notify main thread that engine is loaded
        self.postMessage('engine_loaded');
      })
      .catch((error) => {
        clearTimeout(wasmLoadTimeout);
        self.postMessage(
          'Error: Failed to initialize Stockfish WASM: ' + error.message,
        );
        debugLog(`Initialization error: ${error.message}`);
        isInitializing = false;
      });
  } catch (error) {
    self.postMessage(
      'Error: Failed to load Stockfish WASM script: ' + error.message,
    );
    debugLog(`Script load error: ${error.message}`);
    isInitializing = false;
  }
}

/**
 * Process any commands that were queued while waiting for engine to be ready
 */
function processPendingCommands() {
  if (pendingCommands.length > 0) {
    debugLog(`Processing ${pendingCommands.length} pending commands`);
  }

  while (pendingCommands.length > 0 && stockfish) {
    const command = pendingCommands.shift();
    debugLog(`Processing queued command: ${command}`);
    stockfish.postMessage(command);
  }
}

// Handle cleanup when worker is terminated
self.addEventListener('message', (event) => {
  if (event.data === 'quit' && stockfish) {
    debugLog('Received quit command, shutting down engine');
    stockfish.postMessage('quit');
    stockfish = null;
    isEngineReady = false;
    isInitializing = false;
    self.postMessage('engine_terminated');
  }
});

// Catch global errors
self.addEventListener('error', (error) => {
  self.postMessage(`Worker error: ${error.message}`);
  debugLog(`Worker error: ${error.message}`);
});

// Let the main thread know we're ready to receive commands
self.postMessage('worker_ready');
