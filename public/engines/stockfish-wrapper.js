// Stockfish WASM worker wrapper
let stockfish = null;
let isLoaded = false;
let isInitializing = false;
const pendingCommands = [];

// Function to initialize the engine
function initEngine() {
  if (isInitializing) return;
  isInitializing = true;

  try {
    // Use absolute path from the server root
    importScripts('/stockfish/sf171-79.js');

    // Create the Stockfish instance
    if (typeof Stockfish !== 'undefined') {
      Stockfish()
        .then((sf) => {
          stockfish = sf;
          isLoaded = true;
          postMessage('engine_loaded');

          // Set up engine
          stockfish.addMessageListener = function (callback) {
            this.listen = callback;
          };

          stockfish.addMessageListener((message) => {
            postMessage(message);

            // When engine signals it's ready, process any pending commands
            if (message === 'readyok') {
              processPendingCommands();
            }
          });

          // Initialize UCI mode
          stockfish.postMessage('uci');
          stockfish.postMessage('isready');
        })
        .catch((err) => {
          console.error('Error initializing Stockfish WASM:', err);
          postMessage('engine_not_loaded');
          postMessage(`Error: ${err.message}`);
          isInitializing = false;
        });
    } else {
      postMessage('engine_not_loaded');
      postMessage('Error: Stockfish WASM module not found');
      isInitializing = false;
    }
  } catch (error) {
    console.error('Error loading Stockfish:', error);
    postMessage('engine_not_loaded');
    postMessage(`Error: ${error.message}`);
    isInitializing = false;
  }
}

// Process pending commands
function processPendingCommands() {
  while (pendingCommands.length > 0 && stockfish) {
    const command = pendingCommands.shift();
    stockfish.postMessage(command);
  }
}

// Listen for messages from the main thread
self.onmessage = function (e) {
  const message = e.data;

  if (message === 'init') {
    postMessage('engine_loading');
    initEngine();
  } else if (stockfish && isLoaded) {
    // Pass message to the Stockfish engine
    stockfish.postMessage(message);
  } else if (message === 'quit') {
    if (stockfish) {
      stockfish.postMessage('quit');
      stockfish = null;
    }
    isLoaded = false;
    isInitializing = false;
  } else {
    // Queue commands if engine not ready yet
    pendingCommands.push(message);
    postMessage('Error: Engine not ready');
  }
};
