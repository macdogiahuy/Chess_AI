import React from 'react';
import { useDrag } from 'react-dnd';
import { PiecePosition } from '../utils/chessLogic';

// Map quân cờ đến tên file hình ảnh
const pieceToImageMap: Record<
  'w' | 'b',
  Record<'p' | 'n' | 'b' | 'r' | 'q' | 'k', string>
> = {
  w: {
    k: 'King_white.png',
    q: 'Queen_white.png',
    r: 'Rook_white.png',
    b: 'Bishop_white.png',
    n: 'Knight_white.png',
    p: 'Pawn_white.png',
  },
  b: {
    k: 'King_black.png',
    q: 'Queen_black.png',
    r: 'Rook_black.png',
    b: 'Bishop_black.png',
    n: 'Knight_black.png',
    p: 'Pawn_black.png',
  },
};

interface PieceProps {
  piece: PiecePosition;
  isMyTurn: boolean;
}

const Piece: React.FC<PieceProps> = ({ piece, isMyTurn }) => {
  // Setup drag functionality using react-dnd
  const [{ isDragging }, drag] = useDrag({
    type: 'piece',
    item: { id: piece.square, fromPosition: piece.square },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
    canDrag: () => isMyTurn && piece.color === (isMyTurn ? 'w' : 'b'), // Can only drag if it's your turn
  });

  // Get the image path for the piece
  const imageName = pieceToImageMap[piece.color][piece.type];
  const imagePath = `/img/${imageName}`;

  return (
    <div
      ref={drag as any}
      className={`absolute w-full h-full flex items-center justify-center 
                 ${isDragging ? 'opacity-50 scale-110' : 'opacity-100'}
                 ${isMyTurn ? 'cursor-grab' : 'cursor-not-allowed'}
                 transition-all duration-150`}
      style={{ touchAction: 'none' }}
    >
      <img
        src={imagePath}
        alt={`${piece.color === 'w' ? 'White' : 'Black'} ${getPieceName(
          piece.type,
        )}`}
        className="w-4/5 h-4/5 object-contain drop-shadow-lg"
        style={{
          filter: 'drop-shadow(0px 3px 3px rgba(0, 0, 0, 0.2))',
          transform: isDragging ? 'scale(1.1)' : 'scale(1)',
          transition: 'transform 0.2s',
        }}
      />
    </div>
  );
};

// Hàm trợ giúp để có tên đầy đủ của quân cờ
function getPieceName(type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k'): string {
  const pieceNames = {
    p: 'Pawn',
    n: 'Knight',
    b: 'Bishop',
    r: 'Rook',
    q: 'Queen',
    k: 'King',
  };
  return pieceNames[type];
}

export default Piece;
