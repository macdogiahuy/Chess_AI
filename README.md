# Chess App - Ứng dụng Cờ vua Online

![Chess App Logo](public/img/chess-logo.png)

## 🎯 Tổng quan

Chess App là một ứng dụng web hiện đại cho phép người dùng chơi cờ vua trực tuyến với nhiều tính năng nâng cao như chơi với AI, phân tích trận đấu, và học tập. Ứng dụng được xây dựng bằng React + TypeScript + Tailwind CSS với kiến trúc mở rộng và hiệu suất cao.

## ✨ Tính năng chính

### 🎮 Chơi cờ vua
- **Chơi 1v1 trực tuyến** với Socket.IO
- **Chơi với AI** (Stockfish) - 5 cấp độ khó
- **Chế độ puzzle** để luyện tập
- **Chơi với bạn bè** qua mã phòng

### 🕐 Đồng hồ đếm giờ
- Không giới hạn thời gian
- 1 phút, 3 phút, 5 phút, 10 phút, 15 phút, 30 phút
- Increment (thời gian bổ sung)

### 🔍 Phân tích trận đấu
- **Tích hợp Stockfish** để phân tích nước đi
- **Đánh giá vị trí** và gợi ý nước đi tốt nhất
- **Replay trận đấu** với điều chỉnh tốc độ
- **Xuất PGN** để lưu trữ

### 🎨 Giao diện tùy chỉnh
- **5 themes**: Light, Dark, Wood, Glass, Purple
- **Board themes**: Classic, Wooden, Blue, Green, Purple, Tournament
- **Responsive design** cho mobile, tablet, desktop
- **Animation mượt mà** với Framer Motion

### 🔊 Âm thanh và hiệu ứng
- Âm thanh di chuyển quân cờ
- Âm thanh báo chiếu
- Âm thanh hết giờ
- Tùy chỉnh âm thanh

### 💬 Chat và giao tiếp
- Chat trong trận đấu
- Emoji reactions
- Thông báo real-time

### 👤 Quản lý người dùng
- Đăng ký/Đăng nhập
- Hồ sơ người chơi với Elo rating
- Lịch sử trận đấu
- Thống kê chi tiết

## 🚀 Cài đặt và chạy

### Yêu cầu hệ thống
- Node.js 16.0+
- npm hoặc yarn
- Git

### Cài đặt
```bash
# Clone repository
git clone <repository-url>
cd my-react-app

# Cài đặt dependencies
npm install

# Chạy dự án
npm start
```

Dự án sẽ chạy tại `http://localhost:3000`

### Scripts có sẵn
```bash
npm start          # Chạy development server
npm run build      # Build cho production
npm test           # Chạy tests
npm run eject      # Eject CRA (không khuyến nghị)
```

## 🏗️ Kiến trúc dự án

### Frontend Stack
- **React 19** + TypeScript
- **Tailwind CSS** cho styling
- **React Context** + useReducer cho state management
- **Socket.IO Client** cho real-time communication
- **Framer Motion** cho animations
- **React Hot Toast** cho notifications

### Backend Stack
- **Node.js** + Express.js
- **MongoDB** cho database
- **Socket.IO** cho real-time features
- **JWT** cho authentication
- **Stockfish** cho AI engine

### Cấu trúc thư mục
```
my-react-app/
├── public/                 # Static files
├── src/
│   ├── components/         # React components
│   │   ├── chess/         # Chess-specific components
│   │   ├── game/          # Game-related components
│   │   ├── ui/            # Reusable UI components
│   │   └── auth/          # Authentication components
│   ├── contexts/          # React Context providers
│   ├── hooks/             # Custom React hooks
│   ├── services/          # API and external services
│   ├── types/             # TypeScript type definitions
│   └── utils/             # Utility functions
├── docs/                  # Documentation
└── server/                # Backend code
```

## 🎮 Hướng dẫn sử dụng

### Bắt đầu chơi
1. Mở ứng dụng tại `http://localhost:3000`
2. Chọn tab "Chơi" để bắt đầu ván mới
3. Sử dụng chuột để di chuyển quân cờ
4. Các nước đi hợp lệ sẽ được highlight

### Chơi với AI
1. Chọn tab "Chơi với AI"
2. Chọn độ khó (Người mới → Bậc thầy)
3. Chọn màu cho AI
4. Nhấn "Bắt đầu chơi với AI"

### Phân tích trận đấu
1. Nhấn nút "📊 Phân tích" hoặc chọn tab "Phân tích"
2. Stockfish sẽ phân tích vị trí hiện tại
3. Xem gợi ý nước đi tốt nhất
4. Điều chỉnh độ sâu phân tích

### Cài đặt
1. Nhấn nút "⚙️" để mở cài đặt
2. Tùy chỉnh theme, âm thanh, hiển thị
3. Chọn thời gian chơi
4. Lưu cài đặt

## 📚 Tài liệu

- **[SRS (Software Requirements Specification)](docs/SRS.md)** - Yêu cầu hệ thống chi tiết
- **[User Manual](docs/USER_MANUAL.md)** - Hướng dẫn sử dụng cho người dùng
- **[Developer Guide](docs/DEVELOPER_GUIDE.md)** - Hướng dẫn phát triển
- **[Component Guide](docs/component-guide.md)** - Hướng dẫn các component
- **[Roadmap](docs/roadmap.md)** - Lộ trình phát triển

## 🧪 Testing

```bash
# Chạy unit tests
npm test

# Chạy tests với coverage
npm test -- --coverage

# Chạy tests trong watch mode
npm test -- --watch
```

## 🚀 Deployment

### Build cho production
```bash
npm run build
```

### Environment Variables
Tạo file `.env.local`:
```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_SOCKET_URL=http://localhost:3001
REACT_APP_STOCKFISH_URL=/stockfish/stockfish.js
```

### Docker Deployment
```bash
# Build Docker image
docker build -t chess-app .

# Run container
docker run -p 80:80 chess-app
```

## 🤝 Đóng góp

### Quy trình đóng góp
1. Fork repository
2. Tạo feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'feat: add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Tạo Pull Request

### Code Style
- Sử dụng TypeScript strict mode
- Follow ESLint rules
- Sử dụng Prettier cho formatting
- Viết tests cho features mới

## 📄 License

MIT License - xem file [LICENSE](LICENSE) để biết thêm chi tiết.

## 🙏 Acknowledgments

- [Stockfish](https://stockfishchess.org/) - Chess engine
- [Chess.js](https://github.com/jhlywa/chess.js) - Chess logic library
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [React](https://reactjs.org/) - UI library

## 📞 Liên hệ

- **Email**: support@chessapp.com
- **GitHub**: [Issues](https://github.com/your-repo/issues)
- **Discord**: [Chess App Community](https://discord.gg/chessapp)

---

**Chess App** - Nơi cờ vua gặp công nghệ hiện đại! ♟️✨
