import api from './api';

// Lấy thông tin người dùng theo ID
export const getUserById = async (userId: string) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

// Cập nhật thông tin cá nhân
export const updateProfile = async (userData: {
  username?: string;
  avatar?: string;
  preferences?: {
    theme?: 'light' | 'dark' | 'wood';
    soundEnabled?: boolean;
    showCoordinates?: boolean;
    animationsEnabled?: boolean;
    autoQueen?: boolean;
  };
}) => {
  const response = await api.put('/users/profile', userData);
  return response.data;
};

// Thay đổi mật khẩu
export const changePassword = async (passwordData: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) => {
  const response = await api.put('/users/password', passwordData);
  return response.data;
};

// Lấy lịch sử trận đấu
export const getUserGames = async (userId: string, page = 1, limit = 10) => {
  const response = await api.get(
    `/users/${userId}/games?page=${page}&limit=${limit}`,
  );
  return response.data;
};

// Lấy bảng xếp hạng
export const getLeaderboard = async (page = 1, limit = 10) => {
  const response = await api.get(
    `/users/leaderboard?page=${page}&limit=${limit}`,
  );
  return response.data;
};
