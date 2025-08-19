import { Move, PieceColor, PieceType, Square } from '../types/chess';
import api from './api';

// Lấy danh sách game gần đây
export const getRecentGames = async (page = 1, limit = 10) => {
  const response = await api.get(`/games?page=${page}&limit=${limit}`);
  return response.data;
};

// Lấy chi tiết một game
export const getGameById = async (gameId: string) => {
  const response = await api.get(`/games/${gameId}`);
  return response.data;
};

// Tạo game mới
export const createGame = async (gameData: {
  whiteId: string;
  blackId: string;
  pgn: string;
  result: string;
  timeControl: {
    type: string;
    initialTime: number;
    increment: number;
  };
}) => {
  const response = await api.post('/games', gameData);
  return response.data;
};

// Lưu một nước đi
export const saveMove = async (
  gameId: string,
  moveData: {
    from: Square;
    to: Square;
    piece: PieceType;
    color: PieceColor;
    captured?: PieceType;
    promotion?: PieceType;
    san: string;
  },
) => {
  const response = await api.post(`/games/${gameId}/moves`, moveData);
  return response.data;
};

// Lấy danh sách nước đi của một game
export const getMoves = async (gameId: string): Promise<Move[]> => {
  const response = await api.get<Move[]>(`/games/${gameId}/moves`);
  return response.data;
};

// Lấy các game đang chơi
export const getActiveGames = async () => {
  const response = await api.get('/games/active/me');
  return response.data;
};
