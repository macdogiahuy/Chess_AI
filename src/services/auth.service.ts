import { User } from '../types/user';
import api from './api';

// Đăng nhập
export const login = async (email: string, password: string) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

// Đăng ký
export const register = async (userData: {
  username: string;
  email: string;
  password: string;
}) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

// Đăng nhập với Google
export const loginWithGoogle = async (tokenId: string) => {
  const response = await api.post('/auth/google', { tokenId });
  return response.data;
};

// Đăng nhập với Facebook
export const loginWithFacebook = async (accessToken: string) => {
  const response = await api.post('/auth/facebook', { accessToken });
  return response.data;
};

// Lấy thông tin người dùng đang đăng nhập
export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<User>('/auth/me');
  return response.data;
};

// Đăng xuất (client-side)
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Kiểm tra đã đăng nhập chưa
export const isAuthenticated = (): boolean => {
  return localStorage.getItem('token') !== null;
};
