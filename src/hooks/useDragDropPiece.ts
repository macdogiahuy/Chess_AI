import { useCallback, useEffect, useRef, useState } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { useSettings } from '../contexts/SettingsContext';
import { Square } from '../types/chess';
import { useChessboard } from './useChessboard';

// Define piece types that might be missing in the original type file
type PieceSymbol = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
type PieceColor = 'w' | 'b';

// Interface for drag item
interface DragItem {
  type: string;
  id: string;
  piece: PieceSymbol;
  color: PieceColor;
  fromSquare: Square;
}

/**
 * Custom hook for handling drag and drop of chess pieces
 * @param square The algebraic notation of the square
 * @param piece The piece symbol (e.g. 'p', 'n', 'b', 'r', 'q', 'k')
 * @param color The piece color ('w' or 'b')
 * @returns Props for the drag and drop functionality
 */
export const useDragDropPiece = (
  square: Square,
  piece: PieceSymbol | null,
  color: PieceColor | null,
) => {
  const {
    makeMove,
    currentTurn,
    selectSquare,
    squareToCoords,
    isBoardFlipped,
  } = useChessboard();
  const { settings } = useSettings();
  const [isDragging, setIsDragging] = useState(false);
  const dragTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Determine if this piece can be dragged
  // Assume settings.dragEnabled is true if not defined
  const canDrag = Boolean(
    piece && color === currentTurn && settings.dragEnabled !== false,
  );

  // Set up drag functionality
  const [{ opacity }, dragRef, preview] = useDrag(
    () => ({
      type: 'chess-piece',
      item: (): DragItem | null => {
        if (!piece || !color) return null;

        // Select the square when starting to drag
        selectSquare(square);

        // Set a timeout to update the dragging state (for animations)
        if (dragTimeoutRef.current) {
          clearTimeout(dragTimeoutRef.current);
        }

        dragTimeoutRef.current = setTimeout(() => {
          setIsDragging(true);
        }, 50);

        return {
          type: 'chess-piece',
          id: `${piece}-${color}-${square}`,
          piece,
          color,
          fromSquare: square,
        };
      },
      canDrag: canDrag,
      collect: (monitor) => ({
        opacity: monitor.isDragging() ? 0.5 : 1,
      }),
      end: () => {
        // Clear the timeout and reset dragging state
        if (dragTimeoutRef.current) {
          clearTimeout(dragTimeoutRef.current);
          dragTimeoutRef.current = null;
        }

        setIsDragging(false);
      },
    }),
    [piece, color, square, currentTurn, selectSquare, canDrag],
  );

  // Set up drop functionality
  const [{ isOver, canDrop }, dropRef] = useDrop(
    () => ({
      accept: 'chess-piece',
      canDrop: (item: DragItem) => {
        // Can drop if it's a different square
        return item.fromSquare !== square;
      },
      drop: (item: DragItem) => {
        makeMove(item.fromSquare, square);
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      }),
    }),
    [square, makeMove],
  );

  // When a drag operation ends, clear any visual states
  useEffect(() => {
    return () => {
      if (dragTimeoutRef.current) {
        clearTimeout(dragTimeoutRef.current);
        dragTimeoutRef.current = null;
      }
    };
  }, []);

  // Function to handle click on the square
  const handleSquareClick = useCallback(() => {
    selectSquare(square);
  }, [square, selectSquare]);

  // Get coordinates for positioning
  const [row, col] = squareToCoords(square);

  // Adjust coordinates based on board orientation
  const adjustedRow = isBoardFlipped() ? 7 - row : row;
  const adjustedCol = isBoardFlipped() ? 7 - col : col;

  // Calculate position styles
  const position = {
    x: adjustedCol * 100, // 100% = 1 square width
    y: adjustedRow * 100, // 100% = 1 square height
  };

  return {
    // Refs for drag and drop
    dragRef,
    dropRef,
    preview,

    // State
    isDragging,
    isOver,
    canDrop,
    opacity,

    // Handlers
    handleSquareClick,

    // Position data
    position,

    // Helper props
    canDrag,
  };
};

export default useDragDropPiece;
