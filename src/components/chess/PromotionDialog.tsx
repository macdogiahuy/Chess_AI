import { animated, useSpring } from '@react-spring/web';
import React, { useState } from 'react';
import { PieceColor, PieceType } from '../../types/chess';

interface PromotionDialogProps {
  color: PieceColor;
  onSelect: (piece: PieceType) => void;
  onCancel: () => void;
}

const PromotionDialog: React.FC<PromotionDialogProps> = ({
  color,
  onSelect,
  onCancel,
}) => {
  const [hoveredPiece, setHoveredPiece] = useState<PieceType | null>(null);

  // Animation để hiện dialog
  const springProps = useSpring({
    from: { opacity: 0, transform: 'scale(0.8)' },
    to: { opacity: 1, transform: 'scale(1)' },
    config: { tension: 280, friction: 20 },
  });

  // Lấy ký hiệu Unicode cho quân cờ
  const getPieceSymbol = (piece: PieceType): string => {
    if (color === 'w') {
      switch (piece) {
        case 'q':
          return '♕';
        case 'r':
          return '♖';
        case 'b':
          return '♗';
        case 'n':
          return '♘';
        default:
          return '';
      }
    } else {
      switch (piece) {
        case 'q':
          return '♛';
        case 'r':
          return '♜';
        case 'b':
          return '♝';
        case 'n':
          return '♞';
        default:
          return '';
      }
    }
  };

  // Danh sách quân cờ có thể phong cấp
  const promotionPieces: PieceType[] = ['q', 'r', 'b', 'n'];

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <animated.div
        style={springProps}
        className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-lg shadow-xl w-80"
      >
        <h2 className="text-xl font-bold text-white mb-4 text-center">
          Chọn quân phong cấp
        </h2>

        <div className="grid grid-cols-4 gap-2 mb-6">
          {promotionPieces.map((piece) => (
            <div
              key={piece}
              className={`
                bg-gradient-to-br 
                ${
                  hoveredPiece === piece
                    ? 'from-purple-700 to-purple-900'
                    : 'from-gray-700 to-gray-800'
                } 
                rounded-md p-2 cursor-pointer transition-all duration-200
                hover:scale-110 hover:shadow-lg
                flex items-center justify-center
              `}
              onClick={() => onSelect(piece)}
              onMouseEnter={() => setHoveredPiece(piece)}
              onMouseLeave={() => setHoveredPiece(null)}
            >
              <span
                className={`text-5xl ${
                  color === 'w' ? 'text-white' : 'text-black'
                }`}
              >
                {getPieceSymbol(piece)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center text-sm text-gray-400">
          <div>
            <span className="text-2xl mr-1">{getPieceSymbol('q')}</span>
            <span>Hậu</span>
          </div>
          <div>
            <span className="text-2xl mr-1">{getPieceSymbol('r')}</span>
            <span>Xe</span>
          </div>
          <div>
            <span className="text-2xl mr-1">{getPieceSymbol('b')}</span>
            <span>Tượng</span>
          </div>
          <div>
            <span className="text-2xl mr-1">{getPieceSymbol('n')}</span>
            <span>Mã</span>
          </div>
        </div>

        <button
          className="mt-6 w-full py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
          onClick={onCancel}
        >
          Hủy
        </button>
      </animated.div>
    </div>
  );
};

export default PromotionDialog;
