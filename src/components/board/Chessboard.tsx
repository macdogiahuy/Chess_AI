import React, { useCallback, useMemo } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';
import { useSettings } from '../../contexts/SettingsContext';
import { useChessboard } from '../../hooks/useChessboard';
import { useChessSound } from '../../hooks/useChessSound';
import { Square as SquareType } from '../../types/chess';
import Piece from './Piece';
import Square from './Square';

interface ChessboardProps {
  size?: number; // Kích thước bàn cờ theo pixel
  className?: string;
}

/**
 * Component hiển thị toàn bộ bàn cờ
 */
const Chessboard: React.FC<ChessboardProps> = ({
  size = 560,
  className = '',
}) => {
  const {
    pieces,
    selectedSquare,
    validMoves,
    lastMove,
    currentTurn,
    selectSquare,
    isBoardFlipped,
  } = useChessboard();

  const { settings } = useSettings();
  const { preloadSounds } = useChessSound();

  // Preload sounds
  React.useEffect(() => {
    if (settings.soundEnabled) {
      preloadSounds();
    }
  }, [settings.soundEnabled, preloadSounds]);

  // Xác định backend cho drag-and-drop dựa trên thiết bị
  const dndBackend = useMemo(() => {
    const isTouchDevice =
      'ontouchstart' in window || navigator.maxTouchPoints > 0;
    return isTouchDevice ? TouchBackend : HTML5Backend;
  }, []);

  // Custom options cho TouchBackend
  const dndOptions = useMemo(
    () => ({
      enableMouseEvents: true, // Cho phép cả mouse và touch events
    }),
    [],
  );

  // Hàm xử lý khi click vào một ô
  const handleSquareClick = useCallback(
    (square: SquareType) => {
      selectSquare(square);
    },
    [selectSquare],
  );

  // Tạo grid 8x8 cho bàn cờ
  const boardGrid = useMemo(() => {
    const grid = [];
    const flipped = isBoardFlipped();

    // Vòng lặp qua 8 hàng và 8 cột để tạo 64 ô
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        // Điều chỉnh vị trí nếu bàn cờ bị lật
        const adjustedRow = flipped ? 7 - row : row;
        const adjustedCol = flipped ? 7 - col : col;

        // Chuyển đổi tọa độ thành ký hiệu đại số (vd: e4)
        const squareName =
          String.fromCharCode(97 + adjustedCol) + (8 - adjustedRow);

        // Tìm quân cờ ở vị trí này (nếu có)
        const piece = pieces.find((p) => p.square === squareName);

        // Xác định các trạng thái của ô
        const isSelected = selectedSquare === squareName;
        const isValidMove = validMoves.includes(squareName);
        const isLastMove = Boolean(
          lastMove &&
            (lastMove.from === squareName || lastMove.to === squareName),
        );
        const isCheck = false; // Sẽ cập nhật logic này sau

        grid.push(
          <div
            key={`${row}-${col}`}
            className="relative w-1/8 h-1/8"
            style={{ width: '12.5%', height: '12.5%' }}
          >
            <Square
              row={adjustedRow}
              col={adjustedCol}
              onClick={() => handleSquareClick(squareName as SquareType)}
              isSelected={isSelected}
              isValidMove={isValidMove}
              isLastMove={isLastMove}
              isCheck={isCheck}
            >
              {piece && (
                <Piece
                  type={piece.type}
                  color={piece.color}
                  square={piece.square as SquareType}
                />
              )}
            </Square>
          </div>,
        );
      }
    }

    return grid;
  }, [
    pieces,
    selectedSquare,
    validMoves,
    lastMove,
    handleSquareClick,
    isBoardFlipped,
  ]);

  return (
    <DndProvider backend={dndBackend} options={dndOptions}>
      <div
        className={`relative flex flex-wrap ${className}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          borderRadius: '4px',
        }}
        data-testid="chessboard"
      >
        {boardGrid}

        {/* Indicator showing current turn */}
        <div
          className={`absolute top-2 right-2 w-3 h-3 rounded-full transition-colors duration-300
                     ${
                       currentTurn === 'w'
                         ? 'bg-white border border-gray-400'
                         : 'bg-black'
                     }`}
          title={`${currentTurn === 'w' ? 'White' : 'Black'} to move`}
        />
      </div>
    </DndProvider>
  );
};

export default Chessboard;
