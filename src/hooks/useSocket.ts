import { useCallback, useRef } from 'react';
import io from 'socket.io-client';
import { PieceColor, PieceType, Square } from '../types/chess';

// Define a type for Socket
type SocketType = ReturnType<typeof io>;

// Interface cho các hàm callback của socket
interface SocketCallbacks {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onGameJoined?: (data: { color: PieceColor; gameState: any }) => void;
  onMoveMade?: (data: {
    move: {
      from: Square;
      to: Square;
      piece: PieceType;
      promotion?: PieceType;
    };
    player: string;
    gameState: any;
  }) => void;
  onPlayerUpdate?: (data: { players: any; spectators: number }) => void;
  onMessage?: (data: {
    sender: string;
    text: string;
    timestamp: number;
  }) => void;
  onGameEnded?: (data: { result: string }) => void;
  onPlayerLeft?: (data: { playerId: string; players: any }) => void;
  onError?: (error: any) => void;
}

export const useSocket = (callbacks: SocketCallbacks = {}) => {
  const socketRef = useRef<SocketType | null>(null);

  // Kết nối đến server socket
  const connectSocket = useCallback(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const socketUrl =
      process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

    socketRef.current = io(socketUrl, {
      auth: {
        token,
      },
    });

    // Đăng ký các sự kiện
    if (callbacks.onConnect) {
      socketRef.current.on('connect', callbacks.onConnect);
    }

    if (callbacks.onDisconnect) {
      socketRef.current.on('disconnect', callbacks.onDisconnect);
    }

    if (callbacks.onGameJoined) {
      socketRef.current.on('gameJoined', callbacks.onGameJoined);
    }

    if (callbacks.onMoveMade) {
      socketRef.current.on('moveMade', callbacks.onMoveMade);
    }

    if (callbacks.onPlayerUpdate) {
      socketRef.current.on('playerUpdate', callbacks.onPlayerUpdate);
    }

    if (callbacks.onMessage) {
      socketRef.current.on('message', callbacks.onMessage);
    }

    if (callbacks.onGameEnded) {
      socketRef.current.on('gameEnded', callbacks.onGameEnded);
    }

    if (callbacks.onPlayerLeft) {
      socketRef.current.on('playerLeft', callbacks.onPlayerLeft);
    }

    if (callbacks.onError) {
      socketRef.current.on('error', callbacks.onError);
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [callbacks]);

  // Tham gia vào một phòng game
  const joinGame = useCallback((gameId: string) => {
    if (socketRef.current) {
      socketRef.current.emit('joinGame', gameId);
    }
  }, []);

  // Thực hiện nước đi
  const makeMove = useCallback((gameId: string, move: any) => {
    if (socketRef.current) {
      socketRef.current.emit('makeMove', { gameId, move });
    }
  }, []);

  // Gửi tin nhắn chat
  const sendMessage = useCallback((gameId: string, message: string) => {
    if (socketRef.current) {
      socketRef.current.emit('sendMessage', { gameId, message });
    }
  }, []);

  // Báo kết thúc game
  const gameOver = useCallback((gameId: string, result: string) => {
    if (socketRef.current) {
      socketRef.current.emit('gameOver', { gameId, result });
    }
  }, []);

  // Ngắt kết nối
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }, []);

  // Kiểm tra kết nối
  const isConnected = useCallback(() => {
    return socketRef.current?.connected || false;
  }, []);

  return {
    connectSocket,
    joinGame,
    makeMove,
    sendMessage,
    gameOver,
    disconnect,
    isConnected,
    socket: socketRef.current,
  };
};
