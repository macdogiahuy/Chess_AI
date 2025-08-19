import React from 'react';
import ChessEngine from './ChessEngine';
import PgnViewer from './PgnViewer';

const DemoPage: React.FC = () => {
  // Sample PGN for demo
  const samplePgn = `[Event "World Championship 28th"]
[Site "Reykjavik"]
[Date "1972.07.23"]
[Round "6"]
[White "Spassky, Boris V"]
[Black "Fischer, Robert James"]
[Result "0-1"]
[ECO "D59"]
[WhiteElo "2660"]
[BlackElo "2785"]
[PlyCount "81"]

1. c4 e6 2. Nf3 d5 3. d4 Nf6 4. Nc3 Be7 5. Bg5 O-O 6. e3 h6
7. Bh4 b6 8. cxd5 Nxd5 9. Bxe7 Qxe7 10. Nxd5 exd5 11. Rc1 Be6
12. Qa4 c5 13. Qa3 Rc8 14. Bb5 a6 15. dxc5 bxc5 16. O-O Ra7
17. Be2 Nd7 18. Nd4 Qf8 19. Nxe6 fxe6 20. e4 d4 21. f4 Qe7
22. e5 Rb8 23. Bc4 Kh8 24. Qh3 Nf8 25. b3 a5 26. f5 exf5
27. Rxf5 Nh7 28. Rcf1 Qd8 29. Qg3 Re7 30. h4 Rbe8 31. e6 Rg8
32. Qe5 Qe8 33. a4 Qd8 34. R1f2 Qe8 35. R2f3 Qd8 36. Bd3 Qe8
37. Qe4 Nf6 38. Rxf6 gxf6 39. Rxf6 Kg7 40. Rf5 Kh8 41. Rh5 0-1`;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-6">
        Demo & Tính năng sắp có
      </h1>

      <div className="grid grid-cols-1 gap-8">
        {/* Add the Chess Engine Component */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">
            Stockfish Chess Engine Demo
          </h2>
          <div className="bg-white rounded-lg">
            <ChessEngine />
          </div>
        </div>

        {/* Add the PGN Viewer Component */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">
            PGN Viewer & Analyzer
          </h2>
          <div className="bg-white rounded-lg">
            <PgnViewer initialPgn={samplePgn} />
          </div>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Feature Cards */}
        <FeatureCard
          title="Đấu trực tuyến"
          description="Chơi thời gian thực với bạn bè hoặc đối thủ ngẫu nhiên trên toàn thế giới."
          icon="🌐"
          status="Sắp ra mắt"
        />

        <FeatureCard
          title="Đấu với AI"
          description="Thử thách với máy tính ở nhiều cấp độ khó khác nhau."
          icon="🤖"
          status="Khả dụng"
        />

        <FeatureCard
          title="Câu đố & Huấn luyện"
          description="Nâng cao kỹ năng với các câu đố hàng ngày và luyện tập có mục tiêu."
          icon="🧩"
          status="Sắp ra mắt"
        />

        <FeatureCard
          title="Phân tích ván đấu"
          description="Xem lại các ván đấu với phân tích từng nước và gợi ý cải thiện."
          icon="📊"
          status="Đang phát triển"
        />

        <FeatureCard
          title="Giải đấu"
          description="Tham gia các giải đấu thường xuyên với người chơi cùng trình độ."
          icon="🏆"
          status="Lên kế hoạch"
        />

        <FeatureCard
          title="Nhiều chủ đề"
          description="Tùy chỉnh trải nghiệm chơi với các chủ đề bàn cờ và quân cờ khác nhau."
          icon="🎨"
          status="Khả dụng"
        />
      </div>

      <div className="mt-10">
        <h2 className="text-xl font-bold text-white mb-4">
          Lộ trình phát triển
        </h2>

        <div className="bg-purple-950 rounded-lg p-6">
          <div className="space-y-4">
            <RoadmapItem
              title="Giai đoạn 1: Gameplay cơ bản"
              description="Engine cờ vua, kiểm tra nước đi hợp lệ, giao diện bàn cờ"
              status="Hoàn thành"
              date="Tháng 7/2025"
            />

            <RoadmapItem
              title="Giai đoạn 2: Trải nghiệm người dùng"
              description="Hiệu ứng, âm thanh, chủ đề, thiết kế responsive"
              status="Đang tiến hành"
              date="Tháng 8/2025"
            />

            <RoadmapItem
              title="Giai đoạn 3: Tài khoản người dùng"
              description="Đăng ký, hồ sơ, lịch sử ván đấu, xếp hạng"
              status="Sắp ra mắt"
              date="Tháng 9/2025"
            />

            <RoadmapItem
              title="Giai đoạn 4: Đấu trực tuyến"
              description="Ván đấu thời gian thực, ghép cặp, trò chuyện"
              status="Lên kế hoạch"
              date="Tháng 10/2025"
            />

            <RoadmapItem
              title="Giai đoạn 5: Tính năng nâng cao"
              description="Giải đấu, câu đố, huấn luyện, phân tích"
              status="Lên kế hoạch"
              date="Tháng 11/2025"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper components
const FeatureCard: React.FC<{
  title: string;
  description: string;
  icon: string;
  status: 'Khả dụng' | 'Sắp ra mắt' | 'Đang phát triển' | 'Lên kế hoạch';
}> = ({ title, description, icon, status }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'Khả dụng':
        return 'bg-green-500';
      case 'Sắp ra mắt':
        return 'bg-blue-500';
      case 'Đang phát triển':
        return 'bg-yellow-500';
      case 'Lên kế hoạch':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="bg-purple-950 rounded-lg p-6 shadow-lg flex flex-col h-full">
      <div className="flex items-center mb-4">
        <span className="text-3xl mr-3">{icon}</span>
        <h3 className="text-xl font-semibold text-white">{title}</h3>
      </div>
      <p className="text-gray-300 flex-grow mb-4">{description}</p>
      <div className="flex justify-between items-center">
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}
        >
          {status}
        </span>
        <button className="text-purple-300 hover:text-white">
          Tìm hiểu thêm →
        </button>
      </div>
    </div>
  );
};

const RoadmapItem: React.FC<{
  title: string;
  description: string;
  status: 'Hoàn thành' | 'Đang tiến hành' | 'Sắp ra mắt' | 'Lên kế hoạch';
  date: string;
}> = ({ title, description, status, date }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'Hoàn thành':
        return 'bg-green-500';
      case 'Đang tiến hành':
        return 'bg-blue-500';
      case 'Sắp ra mắt':
        return 'bg-yellow-500';
      case 'Lên kế hoạch':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="flex items-start">
      <div
        className={`mt-1.5 w-3 h-3 rounded-full ${getStatusColor()} mr-4 flex-shrink-0`}
      ></div>
      <div className="flex-grow">
        <div className="flex justify-between">
          <h4 className="text-white font-medium">{title}</h4>
          <span className="text-gray-400 text-sm">{date}</span>
        </div>
        <p className="text-gray-300 text-sm mt-1">{description}</p>
      </div>
    </div>
  );
};

export default DemoPage;
