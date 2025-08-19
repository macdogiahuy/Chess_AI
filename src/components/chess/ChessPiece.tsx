import React from 'react';
import { useDrag } from 'react-dnd';
import { useSettings } from '../../contexts/SettingsContext';
import { PieceColor, PieceType, Square } from '../../types/chess';

interface ChessPieceProps {
  id: string;
  type: PieceType;
  color: PieceColor;
  square: Square;
  canDrag: boolean;
}

const ChessPiece: React.FC<ChessPieceProps> = ({
  id,
  type,
  color,
  square,
  canDrag,
}) => {
  const { settings } = useSettings();

  // Set up drag source
  const [{ isDragging }, drag] = useDrag<any, any, { isDragging: boolean }>(
    () => ({
      type: 'piece',
      item: { id, fromPosition: square, type: `${type}${color}` },
      canDrag: canDrag && settings.dragEnabled,
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    [id, square, type, color, canDrag, settings.dragEnabled],
  );

  // Get piece image path
  const getPieceImagePath = (): string => {
    const pieceTypeMap: Record<PieceType, string> = {
      p: 'Pawn',
      n: 'Knight',
      b: 'Bishop',
      r: 'Rook',
      q: 'Queen',
      k: 'King',
    };

    const pieceName = pieceTypeMap[type];
    const colorName = color === 'w' ? 'white' : 'black';
    return `/img/${pieceName}_${colorName}.png`;
  };

  // Apply animation styles
  const getAnimationStyle = () => {
    if (!settings.animationsEnabled) return {};

    return {
      transition: 'transform 0.2s ease-in-out, opacity 0.2s ease-in-out',
    };
  };

  return (
    <div
      // @ts-ignore - React DnD ref type issues
      ref={drag}
      className={`w-full h-full flex items-center justify-center cursor-grab select-none
        ${isDragging ? 'opacity-50' : 'opacity-100'}
        ${canDrag ? 'hover:scale-110' : ''}`}
      style={getAnimationStyle()}
      data-piece={`${type}${color}`}
      data-square={square}
    >
      <img
        src={getPieceImagePath()}
        alt={`${color === 'w' ? 'White' : 'Black'} ${type}`}
        className="w-full h-full object-contain drop-shadow-md"
      />
    </div>
  );
};

export default ChessPiece;
