import React, { memo } from 'react';
import { useSettings } from '../../contexts/SettingsContext';
import { useChessboard } from '../../hooks/useChessboard';

interface SquareProps {
  row: number;
  col: number;
  children?: React.ReactNode;
  onClick: () => void;
  isSelected: boolean;
  isValidMove: boolean;
  isLastMove: boolean;
  isCheck: boolean;
}

/**
 * Component hiển thị một ô trên bàn cờ
 */
const Square: React.FC<SquareProps> = ({
  row,
  col,
  children,
  onClick,
  isSelected,
  isValidMove,
  isLastMove,
  isCheck,
}) => {
  const { settings } = useSettings();
  const { coordsToSquare } = useChessboard();

  // Xác định màu ô (đen/trắng)
  const isLightSquare = (row + col) % 2 === 0;

  // Xác định tên ô trong ký hiệu đại số (vd: e4)
  const squareName = coordsToSquare(row, col);

  // Tạo các class Tailwind dựa trên trạng thái của ô
  const baseClasses =
    'relative w-full h-full flex items-center justify-center transition-colors duration-200';

  const themeClasses = isLightSquare
    ? 'bg-board-light-square hover:bg-board-light-square-hover'
    : 'bg-board-dark-square hover:bg-board-dark-square-hover';

  const stateClasses = [
    isSelected && 'ring-2 ring-inset ring-blue-500 bg-blue-100',
    isValidMove &&
      'after:absolute after:w-3/12 after:h-3/12 after:rounded-full after:bg-blue-500/40',
    isLastMove && 'bg-yellow-100/40',
    isCheck && 'bg-red-500/30',
  ]
    .filter(Boolean)
    .join(' ');

  // Hiển thị tọa độ (a-h, 1-8) trên các ô viền ngoài
  const showFile = row === 7 && settings.showCoordinates;
  const showRank = col === 0 && settings.showCoordinates;

  return (
    <div
      className={`${baseClasses} ${themeClasses} ${stateClasses}`}
      onClick={onClick}
      data-square={squareName}
    >
      {children}

      {/* Hiển thị tọa độ */}
      {showFile && (
        <div className="absolute bottom-0.5 right-1 text-xs opacity-60 pointer-events-none">
          {String.fromCharCode(97 + col)}
        </div>
      )}
      {showRank && (
        <div className="absolute top-0.5 left-1 text-xs opacity-60 pointer-events-none">
          {8 - row}
        </div>
      )}
    </div>
  );
};

// Sử dụng memo để tránh render lại khi không cần thiết
export default memo(Square);
