/**
 * API service for chess game
 * Handles communication with the backend server
 */

// Types for API requests and responses
import { GameState, Player } from '../types/chess';

// API base URL (would be replaced with actual backend URL in production)
const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Helper function to handle fetch responses
const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `API request failed with status ${response.status}`,
    );
  }
  return response.json();
};

/**
 * Authentication API
 */
export const authAPI = {
  // Register new user
  register: async (email: string, password: string, username: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, username }),
    });
    return handleResponse<{ token: string; user: Player }>(response);
  },

  // Login user
  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<{ token: string; user: Player }>(response);
  },

  // Logout user (client-side only, server session handled by token invalidation)
  logout: () => {
    localStorage.removeItem('chessToken');
    localStorage.removeItem('chessUser');
  },

  // Check if user is logged in
  isLoggedIn: (): boolean => {
    return Boolean(localStorage.getItem('chessToken'));
  },

  // Get current user
  getCurrentUser: (): Player | null => {
    const userString = localStorage.getItem('chessUser');
    return userString ? JSON.parse(userString) : null;
  },

  // Social login with Google
  loginWithGoogle: async (token: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    return handleResponse<{ token: string; user: Player }>(response);
  },
};

/**
 * Game API
 */
export const gameAPI = {
  // Create a new game
  createGame: async (options: {
    opponent?: string; // User ID for opponent or 'computer' for AI
    aiLevel?: number; // AI difficulty level (1-10)
    timeControl?: {
      initial: number; // Time in seconds
      increment: number; // Increment in seconds
    };
  }) => {
    const token = localStorage.getItem('chessToken');
    const response = await fetch(`${API_BASE_URL}/games`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(options),
    });
    return handleResponse<{ gameId: string }>(response);
  },

  // Get game by ID
  getGame: async (gameId: string) => {
    const token = localStorage.getItem('chessToken');
    const response = await fetch(`${API_BASE_URL}/games/${gameId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse<GameState>(response);
  },

  // Make a move
  makeMove: async (
    gameId: string,
    from: string,
    to: string,
    promotion?: string,
  ) => {
    const token = localStorage.getItem('chessToken');
    const response = await fetch(`${API_BASE_URL}/games/${gameId}/move`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ from, to, promotion }),
    });
    return handleResponse<{ success: boolean; gameState: GameState }>(response);
  },

  // Resign game
  resignGame: async (gameId: string) => {
    const token = localStorage.getItem('chessToken');
    const response = await fetch(`${API_BASE_URL}/games/${gameId}/resign`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse<{ success: boolean }>(response);
  },

  // Offer draw
  offerDraw: async (gameId: string) => {
    const token = localStorage.getItem('chessToken');
    const response = await fetch(`${API_BASE_URL}/games/${gameId}/offer-draw`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse<{ success: boolean }>(response);
  },

  // Respond to draw offer
  respondToDraw: async (gameId: string, accept: boolean) => {
    const token = localStorage.getItem('chessToken');
    const response = await fetch(
      `${API_BASE_URL}/games/${gameId}/respond-draw`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ accept }),
      },
    );
    return handleResponse<{ success: boolean }>(response);
  },

  // Get user game history
  getUserGames: async (userId?: string, page = 1, limit = 10) => {
    const token = localStorage.getItem('chessToken');
    const userIdParam = userId ? `userId=${userId}&` : '';
    const response = await fetch(
      `${API_BASE_URL}/games/history?${userIdParam}page=${page}&limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    return handleResponse<{ games: GameState[]; total: number }>(response);
  },

  // Get game analysis
  getGameAnalysis: async (gameId: string) => {
    const token = localStorage.getItem('chessToken');
    const response = await fetch(`${API_BASE_URL}/games/${gameId}/analysis`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse<any>(response);
  },
};

/**
 * User API
 */
export const userAPI = {
  // Get user profile
  getProfile: async (userId?: string) => {
    const token = localStorage.getItem('chessToken');
    const endpoint = userId ? `/users/${userId}` : '/users/me';
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse<Player>(response);
  },

  // Update user profile
  updateProfile: async (data: Partial<Player>) => {
    const token = localStorage.getItem('chessToken');
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return handleResponse<Player>(response);
  },

  // Get user leaderboard
  getLeaderboard: async (page = 1, limit = 10) => {
    const response = await fetch(
      `${API_BASE_URL}/users/leaderboard?page=${page}&limit=${limit}`,
    );
    return handleResponse<{ users: Player[]; total: number }>(response);
  },

  // Upload profile picture
  uploadProfilePicture: async (file: File) => {
    const token = localStorage.getItem('chessToken');
    const formData = new FormData();
    formData.append('profilePicture', file);

    const response = await fetch(`${API_BASE_URL}/users/me/profile-picture`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    return handleResponse<{ imageUrl: string }>(response);
  },
};

// Export the API service
const APIService = {
  auth: authAPI,
  game: gameAPI,
  user: userAPI,
};

export default APIService;
