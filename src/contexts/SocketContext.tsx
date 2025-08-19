import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import socketIOClient from 'socket.io-client';
import { useAuth } from './AuthContext';

// Define socket events
export type GameEvent =
  | 'connection'
  | 'disconnect'
  | 'game:join'
  | 'game:leave'
  | 'game:move'
  | 'game:offer-draw'
  | 'game:resign'
  | 'game:chat'
  | 'game:time-update'
  | 'game:game-over'
  | 'user:online'
  | 'user:offline'
  | 'challenge:send'
  | 'challenge:accept'
  | 'challenge:reject';

// Define socket context interface
interface SocketContextProps {
  socket: any;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  joinGame: (gameId: string) => void;
  leaveGame: (gameId: string) => void;
  sendMove: (gameId: string, move: any) => void;
  sendChat: (gameId: string, message: string) => void;
  offerDraw: (gameId: string) => void;
  resign: (gameId: string) => void;
  challengePlayer: (userId: string, gameOptions: any) => void;
}

// Create the socket context
const SocketContext = createContext<SocketContextProps | undefined>(undefined);

// Get the socket URL from environment
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';

// Socket provider props
interface SocketProviderProps {
  children: ReactNode;
}

// Socket provider component
export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, isAuthenticated } = useAuth();

  // Initialize socket connection
  const connect = () => {
    if (socket) return;

    // Create socket instance
    const socketInstance = socketIOClient(SOCKET_URL, {
      auth: isAuthenticated
        ? { token: localStorage.getItem('chessToken') }
        : undefined,
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Set up event listeners
    socketInstance.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (error: any) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    // Store the socket instance
    setSocket(socketInstance);
  };

  // Disconnect socket
  const disconnect = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
      setIsConnected(false);
    }
  };

  // Connect or disconnect based on authentication status
  useEffect(() => {
    if (isAuthenticated) {
      connect();
    } else {
      disconnect();
    }

    // Clean up on unmount
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [isAuthenticated]);

  // Join a game room
  const joinGame = (gameId: string) => {
    if (socket && isConnected) {
      socket.emit('game:join', { gameId });
    }
  };

  // Leave a game room
  const leaveGame = (gameId: string) => {
    if (socket && isConnected) {
      socket.emit('game:leave', { gameId });
    }
  };

  // Send a move
  const sendMove = (gameId: string, move: any) => {
    if (socket && isConnected) {
      socket.emit('game:move', { gameId, move });
    }
  };

  // Send a chat message
  const sendChat = (gameId: string, message: string) => {
    if (socket && isConnected) {
      socket.emit('game:chat', { gameId, message });
    }
  };

  // Offer a draw
  const offerDraw = (gameId: string) => {
    if (socket && isConnected) {
      socket.emit('game:offer-draw', { gameId });
    }
  };

  // Resign from a game
  const resign = (gameId: string) => {
    if (socket && isConnected) {
      socket.emit('game:resign', { gameId });
    }
  };

  // Challenge another player
  const challengePlayer = (userId: string, gameOptions: any) => {
    if (socket && isConnected) {
      socket.emit('challenge:send', { userId, gameOptions });
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        connect,
        disconnect,
        joinGame,
        leaveGame,
        sendMove,
        sendChat,
        offerDraw,
        resign,
        challengePlayer,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

// Custom hook to use the socket context
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
