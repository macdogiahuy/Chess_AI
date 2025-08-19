import { animated } from '@react-spring/web';
import React, { memo, useRef } from 'react';
import { useChessboardAnimation } from '../../hooks/useChessboardAnimation';
import { useDragDropPiece } from '../../hooks/useDragDropPiece';
import { Square as SquareType } from '../../types/chess';

// Kiểu dữ liệu cho quân cờ
type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
type PieceColor = 'w' | 'b';

interface PieceProps {
  type: PieceType;
  color: PieceColor;
  square: SquareType;
}

/**
 * Component hiển thị quân cờ với khả năng kéo thả
 */
const Piece: React.FC<PieceProps> = ({ type, color, square }) => {
  const pieceRef = useRef<HTMLDivElement>(null);

  // Sử dụng các hooks đã tạo
  const {
    dragRef,
    dropRef,
    preview,
    isDragging,
    opacity,
    handleSquareClick,
    canDrag,
  } = useDragDropPiece(square, type, color);

  const { springProps } = useChessboardAnimation(square);

  // Path tới hình ảnh quân cờ
  const piecePath = `/assets/pieces/${color}${type}.svg`;

  // Set drag preview và ref
  dragRef(pieceRef);

  return (
    <animated.div
      ref={pieceRef}
      className={`absolute w-full h-full flex items-center justify-center cursor-grab
                 ${isDragging ? 'cursor-grabbing' : ''} 
                 ${canDrag ? 'hover:scale-110' : ''} 
                 transition-transform duration-150`}
      style={{
        ...springProps,
        opacity,
        touchAction: 'none', // Ngăn chặn scroll trên touch screen khi kéo thả
      }}
      onClick={handleSquareClick}
      data-piece={`${color}${type}`}
      data-square={square}
    >
      <img
        src={piecePath}
        alt={`${color === 'w' ? 'White' : 'Black'} ${getPieceName(type)}`}
        className="w-[85%] h-[85%] select-none pointer-events-none"
        draggable={false}
      />
    </animated.div>
  );
};

// Helper function để lấy tên đầy đủ của quân cờ
function getPieceName(type: PieceType): string {
  const pieceNames: Record<PieceType, string> = {
    p: 'Pawn',
    n: 'Knight',
    b: 'Bishop',
    r: 'Rook',
    q: 'Queen',
    k: 'King',
  };
  return pieceNames[type];
}

// Sử dụng memo để tránh render lại khi không cần thiết
export default memo(Piece);
