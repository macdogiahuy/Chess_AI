import React, { createContext, ReactNode, useContext, useState } from 'react';

// Định nghĩa cấu trúc dữ liệu của người dùng
export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  name?: string;
  joinDate: Date;
  // Thêm các thông tin khác về người dùng ở đây
  gamesPlayed?: number;
  gamesWon?: number;
  rating?: number;
}

// Định nghĩa dữ liệu context xác thực
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

// Tạo context với giá trị mặc định
export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  login: async () => false,
  register: async () => false,
  logout: () => {},
  updateUser: () => {},
});

// Hook để sử dụng AuthContext
export const useAuth = () => useContext(AuthContext);

// Người dùng mẫu cho mục đích phát triển
const DEMO_USERS = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User',
    avatarUrl:
      'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y',
    joinDate: new Date('2023-01-01'),
    gamesPlayed: 125,
    gamesWon: 78,
    rating: 1850,
  },
  {
    id: '2',
    username: 'user',
    email: 'user@example.com',
    password: 'user123',
    name: 'Regular User',
    avatarUrl:
      'https://www.gravatar.com/avatar/11111111111111111111111111111111?d=mp&f=y',
    joinDate: new Date('2023-02-15'),
    gamesPlayed: 45,
    gamesWon: 20,
    rating: 1200,
  },
];

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    // Kiểm tra xem người dùng đã đăng nhập chưa (từ localStorage)
    const savedUser = localStorage.getItem('chessUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const isAuthenticated = !!user;

  // Đăng nhập
  const login = async (
    username: string,
    password: string,
  ): Promise<boolean> => {
    // Mô phỏng API gọi
    return new Promise((resolve) => {
      setTimeout(() => {
        // Tìm người dùng trong danh sách mẫu
        const foundUser = DEMO_USERS.find(
          (u) => u.username === username && u.password === password,
        );

        if (foundUser) {
          // Bỏ qua mật khẩu trước khi lưu vào state
          const { password: _, ...userWithoutPassword } = foundUser;
          setUser(userWithoutPassword as User);
          // Lưu thông tin người dùng vào localStorage
          localStorage.setItem(
            'chessUser',
            JSON.stringify(userWithoutPassword),
          );
          resolve(true);
        } else {
          resolve(false);
        }
      }, 800); // Mô phỏng độ trễ mạng
    });
  };

  // Đăng ký
  const register = async (
    username: string,
    email: string,
    password: string,
  ): Promise<boolean> => {
    // Mô phỏng API gọi
    return new Promise((resolve) => {
      setTimeout(() => {
        // Kiểm tra xem tên người dùng hoặc email đã tồn tại chưa
        const userExists = DEMO_USERS.some(
          (u) => u.username === username || u.email === email,
        );

        if (!userExists) {
          // Trong ứng dụng thực, ID sẽ được tạo bởi backend
          const newUser: User = {
            id: Date.now().toString(),
            username,
            email,
            avatarUrl: `https://www.gravatar.com/avatar/${Math.random()
              .toString(36)
              .substring(2)}?d=identicon`,
            joinDate: new Date(),
            gamesPlayed: 0,
            gamesWon: 0,
            rating: 1000,
          };

          // Trong môi trường thực, người dùng mới sẽ được lưu vào cơ sở dữ liệu
          // Ở đây chúng ta chỉ cập nhật state
          setUser(newUser);
          localStorage.setItem('chessUser', JSON.stringify(newUser));
          resolve(true);
        } else {
          resolve(false);
        }
      }, 800);
    });
  };

  // Đăng xuất
  const logout = () => {
    setUser(null);
    localStorage.removeItem('chessUser');
  };

  // Cập nhật thông tin người dùng
  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('chessUser', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};
