// Định nghĩa kiểu dữ liệu cho User
export interface User {
  id: string;
  username: string;
  email: string;
  avatar: string;
  rating: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  createdAt: string;
  lastLogin?: string;
  preferences: UserPreferences;
}

// Tùy chọn của người dùng
export interface UserPreferences {
  theme: 'light' | 'dark' | 'wood';
  soundEnabled: boolean;
  showCoordinates: boolean;
  animationsEnabled: boolean;
  autoQueen: boolean;
}

// Dùng cho đăng ký
export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// Dùng cho đăng nhập
export interface LoginData {
  email: string;
  password: string;
}

// Kết quả xác thực
export interface AuthResponse {
  token: string;
  user: User;
}
