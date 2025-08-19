import React from 'react';
import { useDrop } from 'react-dnd';
import { Square } from '../../types/chess';

interface ChessSquareProps {
  id: Square;
  isLight: boolean;
  isSelected?: boolean;
  isValidMove?: boolean;
  isLastMove?: boolean;
  isCheck?: boolean;
  showCoordinates?: boolean;
  file: string;
  rank: number;
  onClick?: (square: Square) => void;
  children?: React.ReactNode;
}

const ChessSquare: React.FC<ChessSquareProps> = ({
  id,
  isLight,
  isSelected = false,
  isValidMove = false,
  isLastMove = false,
  isCheck = false,
  showCoordinates = true,
  file,
  rank,
  onClick,
  children,
}) => {
  // Set up drop target for square
  const [{ isOver }, drop] = useDrop<any, any, { isOver: boolean }>(() => ({
    accept: 'piece',
    drop: () => ({ toPosition: id }),
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  // Get base square color
  const getBaseColor = () => {
    if (isLight) {
      return 'bg-amber-100';
    }
    return 'bg-amber-800';
  };

  // Calculate highlight colors
  const getHighlightColor = () => {
    if (isSelected) {
      return 'ring-4 ring-inset ring-blue-500 ring-opacity-70';
    }
    if (isOver) {
      return 'ring-4 ring-inset ring-green-500 ring-opacity-70';
    }
    if (isValidMove) {
      return 'after:absolute after:inset-0 after:m-auto after:w-3 after:h-3 after:bg-blue-500 after:rounded-full after:opacity-60';
    }
    if (isLastMove) {
      return 'bg-yellow-300 bg-opacity-30';
    }
    if (isCheck) {
      return 'bg-red-500 bg-opacity-40';
    }
    return '';
  };

  // Show coordinates on edges
  const showFileCoordinate = rank === 1;
  const showRankCoordinate = file === 'a';

  return (
    <div
      // @ts-ignore - React DnD ref type issues
      ref={drop}
      className={`relative w-full h-full ${getBaseColor()} ${getHighlightColor()} flex items-center justify-center`}
      style={{ aspectRatio: '1/1' }}
      data-square={id}
      onClick={() => onClick && onClick(id)}
    >
      {children}

      {/* File coordinate (a, b, c, ...) */}
      {showCoordinates && showFileCoordinate && (
        <div className="absolute right-1 bottom-0 text-xs font-semibold opacity-70">
          {file}
        </div>
      )}

      {/* Rank coordinate (1, 2, 3, ...) */}
      {showCoordinates && showRankCoordinate && (
        <div className="absolute left-1 top-0 text-xs font-semibold opacity-70">
          {rank}
        </div>
      )}
    </div>
  );
};

export default ChessSquare;
