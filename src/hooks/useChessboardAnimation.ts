import { useSpring } from '@react-spring/web';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Square } from '../types/chess';
import { useChessboard } from './useChessboard';

/**
 * Custom hook for handling animations in the chess board
 * @param square Square in algebraic notation
 * @returns Animation properties and state
 */
export const useChessboardAnimation = (square: Square) => {
  const { lastMove, pieces, validMoves, selectedSquare } = useChessboard();
  const { settings } = useSettings();
  const [highlight, setHighlight] = useState<string | null>(null);
  const prevMoveRef = useRef(lastMove);

  // Determine if this square is part of the last move
  const isLastMoveSquare =
    lastMove && (lastMove.from === square || lastMove.to === square);

  // Determine if this square is a valid move
  const isValidMoveSquare = validMoves.includes(square);

  // Determine if this square is selected
  const isSelectedSquare = selectedSquare === square;

  // Determine if this square has a piece
  const hasPiece = pieces.some((p) => p.square === square);

  // Get row and column for checkerboard pattern
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = 8 - parseInt(square.charAt(1));
  const isLightSquare = (file + rank) % 2 !== 0;

  // Initialize animation for piece movement
  const [springProps, api] = useSpring(() => ({
    from: { transform: 'translate(0%, 0%)' },
    config: { tension: 300, friction: 20 },
  }));

  // Determine highlight type based on square state
  useEffect(() => {
    if (isSelectedSquare) {
      setHighlight('selected');
    } else if (lastMove && lastMove.to === square) {
      setHighlight('destination');
    } else if (lastMove && lastMove.from === square) {
      setHighlight('source');
    } else if (isValidMoveSquare) {
      setHighlight('valid-move');
    } else {
      setHighlight(null);
    }
  }, [isSelectedSquare, lastMove, isValidMoveSquare, square]);

  // Animate when a piece moves to or from this square
  useEffect(() => {
    if (!settings.animationsEnabled) return;

    // Only animate if the last move changed and this square is part of it
    if (lastMove && lastMove !== prevMoveRef.current) {
      if (lastMove.to === square) {
        // If this is the destination square, animate the piece coming in
        const piece = pieces.find((p) => p.square === square);
        if (piece) {
          // Calculate from where the piece is coming
          const fromSquare = lastMove.from;
          const fromFile = fromSquare.charCodeAt(0) - 'a'.charCodeAt(0);
          const fromRank = 8 - parseInt(fromSquare.charAt(1));
          const toFile = square.charCodeAt(0) - 'a'.charCodeAt(0);
          const toRank = 8 - parseInt(square.charAt(1));

          // Calculate the difference
          const deltaX = (fromFile - toFile) * 100;
          const deltaY = (fromRank - toRank) * 100;

          // Animate from the source position to here
          api.start({
            from: { transform: `translate(${deltaX}%, ${deltaY}%)` },
            to: { transform: 'translate(0%, 0%)' },
          });
        }
      }

      // Update the ref
      prevMoveRef.current = lastMove;
    }
  }, [lastMove, square, api, pieces, settings.animationsEnabled]);

  // Calculate the square color class
  const getSquareColorClass = useCallback(() => {
    return isLightSquare ? 'square-light' : 'square-dark';
  }, [isLightSquare]);

  // Calculate highlight class
  const getHighlightClass = useCallback(() => {
    if (!settings.showMoveHighlight) return '';

    switch (highlight) {
      case 'selected':
        return 'highlight-selected';
      case 'destination':
        return 'highlight-destination';
      case 'source':
        return 'highlight-source';
      case 'valid-move':
        return hasPiece ? 'highlight-capture' : 'highlight-valid-move';
      default:
        return '';
    }
  }, [highlight, settings.showMoveHighlight, hasPiece]);

  return {
    isLightSquare,
    isLastMoveSquare,
    isValidMoveSquare,
    isSelectedSquare,
    hasPiece,
    springProps,
    getSquareColorClass,
    getHighlightClass,
  };
};

export default useChessboardAnimation;
