import { animated, useSpring } from '@react-spring/web';
import React, { useState } from 'react';
import { Move } from '../../types/chess';

interface MoveHistoryProps {
  moves: Move[];
  onMoveClick?: (moveIndex: number) => void;
  currentPosition?: number;
}

const MoveHistory: React.FC<MoveHistoryProps> = ({
  moves,
  onMoveClick,
  currentPosition = moves.length - 1,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Tạo cặp nước đi (lượt trắng + lượt đen)
  const createMovePairs = () => {
    const pairs = [];

    for (let i = 0; i < moves.length; i += 2) {
      pairs.push({
        moveNumber: Math.floor(i / 2) + 1,
        whiteMove: moves[i],
        blackMove: i + 1 < moves.length ? moves[i + 1] : null,
      });
    }

    return pairs;
  };

  // Xử lý khi click vào nước đi
  const handleMoveClick = (index: number) => {
    if (onMoveClick) {
      onMoveClick(index);
    }
  };

  // Animation cho bảng nước đi
  const containerSpring = useSpring({
    from: { opacity: 0, transform: 'translateY(20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    config: { tension: 280, friction: 20 },
  });

  // Hiệu ứng hover cho nước đi
  const getHoverStyle = (index: number) => {
    return {
      backgroundColor:
        hoveredIndex === index ? 'rgba(96, 165, 250, 0.2)' : 'transparent',
      cursor: onMoveClick ? 'pointer' : 'default',
    };
  };

  // Hiệu ứng cho nước đi hiện tại
  const getCurrentMoveStyle = (index: number) => {
    return index === currentPosition
      ? 'bg-blue-600 text-white font-medium rounded'
      : '';
  };

  const movePairs = createMovePairs();

  return (
    <animated.div
      style={containerSpring}
      className="bg-gray-800 bg-opacity-75 rounded-lg p-3 w-full"
    >
      <h3 className="text-white text-lg font-semibold mb-2">Lịch sử nước đi</h3>

      <div className="max-h-72 overflow-y-auto pr-2 custom-scrollbar">
        <table className="w-full text-sm text-gray-200">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="py-2 text-left">#</th>
              <th className="py-2 text-left">Trắng</th>
              <th className="py-2 text-left">Đen</th>
            </tr>
          </thead>
          <tbody>
            {movePairs.map((pair, pairIndex) => (
              <tr
                key={pair.moveNumber}
                className="border-b border-gray-700 last:border-0"
              >
                <td className="py-2 text-gray-400">{pair.moveNumber}.</td>
                <td
                  className={`py-2 px-2 ${getCurrentMoveStyle(pairIndex * 2)}`}
                  style={getHoverStyle(pairIndex * 2)}
                  onClick={() => handleMoveClick(pairIndex * 2)}
                  onMouseEnter={() => setHoveredIndex(pairIndex * 2)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {pair.whiteMove?.san}
                </td>
                <td
                  className={`py-2 px-2 ${
                    pair.blackMove ? getCurrentMoveStyle(pairIndex * 2 + 1) : ''
                  }`}
                  style={pair.blackMove ? getHoverStyle(pairIndex * 2 + 1) : {}}
                  onClick={() =>
                    pair.blackMove && handleMoveClick(pairIndex * 2 + 1)
                  }
                  onMouseEnter={() =>
                    pair.blackMove && setHoveredIndex(pairIndex * 2 + 1)
                  }
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {pair.blackMove?.san}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </animated.div>
  );
};

export default MoveHistory;
