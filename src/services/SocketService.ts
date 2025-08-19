import socketIo from 'socket.io-client';
import { GameState, Move, PieceColor } from '../types/chess';

// Define the events that can be received from the server
export interface ServerToClientEvents {
  // Game events
  gameCreated: (gameId: string) => void;
  gameStarted: (gameState: GameState) => void;
  gameUpdated: (gameState: GameState) => void;
  gameEnded: (result: { winner: PieceColor | 'draw'; reason: string }) => void;

  // Move events
  moveReceived: (move: Move) => void;
  moveRejected: (reason: string) => void;

  // Time events
  timeUpdate: (times: { white: number; black: number }) => void;

  // Chat events
  chatMessage: (message: {
    sender: string;
    text: string;
    timestamp: number;
  }) => void;

  // Connection events
  opponentConnected: (username: string) => void;
  opponentDisconnected: () => void;

  // Error events
  error: (message: string) => void;
}

// Define the events that can be sent to the server
export interface ClientToServerEvents {
  // Game events
  createGame: (options: {
    timeControl?: { initial: number; increment: number };
    color?: PieceColor;
  }) => void;
  joinGame: (gameId: string) => void;

  // Move events
  makeMove: (move: { from: string; to: string; promotion?: string }) => void;

  // Game control events
  offerDraw: () => void;
  respondToDrawOffer: (accept: boolean) => void;
  resign: () => void;

  // Chat events
  sendMessage: (text: string) => void;
}

class SocketService {
  private socket: any = null;
  private readonly apiUrl: string;
  private gameListeners: Map<string, Function[]> = new Map();

  constructor(
    apiUrl: string = process.env.REACT_APP_API_URL || 'http://localhost:3001',
  ) {
    this.apiUrl = apiUrl;
  }

  // Connect to the socket server
  connect(token?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = socketIo(this.apiUrl, {
          auth: token ? { token } : undefined,
          transports: ['websocket'],
          autoConnect: true,
        });

        this.socket.on('connect', () => {
          console.log('Socket connected!');
          resolve();
        });

        this.socket.on('connect_error', (err: Error) => {
          console.error('Socket connection error:', err);
          reject(err);
        });

        // Setup error handling
        this.socket.on('error', (message: string) => {
          console.error('Socket error:', message);
        });
      } catch (error) {
        console.error('Failed to connect to socket server:', error);
        reject(error);
      }
    });
  }

  // Disconnect from the socket server
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      console.log('Socket disconnected');
    }
  }

  // Check if socket is connected
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Game methods
  createGame(options: {
    timeControl?: { initial: number; increment: number };
    color?: PieceColor;
  }): void {
    this.socket?.emit('createGame', options);
  }

  joinGame(gameId: string): void {
    this.socket?.emit('joinGame', gameId);
  }

  makeMove(move: { from: string; to: string; promotion?: string }): void {
    this.socket?.emit('makeMove', move);
  }

  offerDraw(): void {
    this.socket?.emit('offerDraw');
  }

  respondToDrawOffer(accept: boolean): void {
    this.socket?.emit('respondToDrawOffer', accept);
  }

  resign(): void {
    this.socket?.emit('resign');
  }

  sendMessage(text: string): void {
    this.socket?.emit('sendMessage', text);
  }

  // Event listeners
  on<K extends keyof ServerToClientEvents>(
    event: K,
    callback: ServerToClientEvents[K],
  ): void {
    if (!this.socket) return;

    // Store the listener in our map to enable easy removal later
    if (!this.gameListeners.has(event)) {
      this.gameListeners.set(event, []);
    }
    this.gameListeners.get(event)?.push(callback as Function);

    this.socket.on(event, callback as any);
  }

  // Remove a specific event listener
  off<K extends keyof ServerToClientEvents>(
    event: K,
    callback?: ServerToClientEvents[K],
  ): void {
    if (!this.socket) return;

    if (callback) {
      this.socket.off(event, callback as any);

      // Remove from our map
      const listeners = this.gameListeners.get(event);
      if (listeners) {
        const index = listeners.indexOf(callback as Function);
        if (index !== -1) {
          listeners.splice(index, 1);
        }
      }
    } else {
      // Remove all listeners for this event
      this.socket.off(event);
      this.gameListeners.delete(event);
    }
  }

  // Remove all listeners
  removeAllListeners(): void {
    if (!this.socket) return;

    // Convert keys to array before iterating to avoid TypeScript error
    Array.from(this.gameListeners.keys()).forEach((event) => {
      this.socket?.off(event as keyof ServerToClientEvents);
    });

    this.gameListeners.clear();
  }
}

// Create a singleton instance
const socketService = new SocketService();

export default socketService;
