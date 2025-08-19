import React from 'react';
import { useDrop } from 'react-dnd';
import { useGameContext } from '../../contexts/GameContext';
import { useSettings } from '../../contexts/SettingsContext';
import { PieceColor, PiecePosition, Square } from '../../types/chess';
import ChessPiece from './ChessPiece';
import { useTimeControl } from '../../contexts/TimeControlContext';
import ChessSquare from './ChessSquare';

const Chessboard: React.FC = () => {
  const { state, dispatch, chess } = useGameContext();
  const { addIncrement, startClock, isRunning } = useTimeControl();
  const { settings } = useSettings();

  // Create 8x8 board
  const renderBoard = () => {
    const squares = [];
    const ranks = settings.flipBoard
      ? [1, 2, 3, 4, 5, 6, 7, 8]
      : [8, 7, 6, 5, 4, 3, 2, 1];
    const files = settings.flipBoard
      ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a']
      : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

    for (let rankIndex = 0; rankIndex < 8; rankIndex++) {
      const rank = ranks[rankIndex];

      for (let fileIndex = 0; fileIndex < 8; fileIndex++) {
        const file = files[fileIndex];
        const squareId = `${file}${rank}` as Square;
        const isLightSquare = (rankIndex + fileIndex) % 2 === 0;
        const piece = findPieceBySquare(squareId);

        // Check if square is selected or a valid move
        const isSelected = state.selectedSquare === squareId;
        const isValidMove = state.validMoves.includes(squareId);
        const isLastMoveSquare =
          state.lastMove &&
          (state.lastMove.from === squareId || state.lastMove.to === squareId)
            ? true
            : undefined;
        const isCheck =
          state.check &&
          piece?.type === 'k' &&
          ((state.currentTurn === 'w' && piece.color === 'b') ||
            (state.currentTurn === 'b' && piece.color === 'w'));

        squares.push(
          <ChessSquare
            key={squareId}
            id={squareId}
            isLight={isLightSquare}
            isSelected={isSelected}
            isValidMove={isValidMove}
            isLastMove={isLastMoveSquare}
            isCheck={isCheck}
            showCoordinates={settings.showCoordinates}
            file={file}
            rank={rank}
            onClick={handleSquareClick}
          >
            {piece && (
              <ChessPiece
                id={`${piece.type}${piece.color}${squareId}`}
                type={piece.type}
                color={piece.color}
                square={squareId}
                canDrag={
                  piece.color === state.currentTurn &&
                  state.status === 'ongoing'
                }
              />
            )}
          </ChessSquare>,
        );
      }
    }

    return squares;
  };

  // Find piece on a specific square
  const findPieceBySquare = (square: Square): PiecePosition | undefined => {
    return state.pieces.find((piece) => piece.square === square);
  };

  // Handle selecting a square
  const handleSquareClick = (square: Square) => {
    // If we already have a selected square
    if (state.selectedSquare) {
      // If clicking the same square, deselect it
      if (state.selectedSquare === square) {
        dispatch({ type: 'SELECT_SQUARE', payload: null });
        dispatch({ type: 'SET_VALID_MOVES', payload: [] });
        return;
      }

      // If clicking a valid move square, make the move
      if (state.validMoves.includes(square)) {
        const from = state.selectedSquare;
        const to = square;

        // Determine if this is a pawn promotion move
        const piece = findPieceBySquare(from);
        const isPromotion =
          piece?.type === 'p' &&
          ((piece.color === 'w' && to[1] === '8') ||
            (piece.color === 'b' && to[1] === '1'));

        if (isPromotion && !settings.autoQueen) {
          // Handle promotion dialog (to be implemented)
          // For now, automatically promote to queen
          const moveResult = chess.move({ from, to, promotion: 'q' });

          if (moveResult) {
            dispatch({
              type: 'MAKE_MOVE',
              payload: {
                from,
                to,
                moveDetails: {
                  from,
                  to,
                  piece: moveResult.piece as any,
                  color: moveResult.color as PieceColor,
                  captured: moveResult.captured as any,
                  promotion: moveResult.promotion as any,
                  san: moveResult.san,
                  flags: moveResult.flags,
                  timestamp: Date.now(),
                },
              },
            });
            // increment and start clock if needed
            addIncrement(moveResult.color as PieceColor);
            if (!isRunning) startClock();
          }
        } else {
          // Regular move
          const moveResult = chess.move({ from, to });

          if (moveResult) {
            dispatch({
              type: 'MAKE_MOVE',
              payload: {
                from,
                to,
                moveDetails: {
                  from,
                  to,
                  piece: moveResult.piece as any,
                  color: moveResult.color as PieceColor,
                  captured: moveResult.captured as any,
                  promotion: moveResult.promotion as any,
                  san: moveResult.san,
                  flags: moveResult.flags,
                  timestamp: Date.now(),
                },
              },
            });
            // increment and start clock if needed
            addIncrement(moveResult.color as PieceColor);
            if (!isRunning) startClock();
          }
        }
      } else {
        // If clicking another square with a piece of the current player's color
        const piece = findPieceBySquare(square);
        if (piece && piece.color === state.currentTurn) {
          dispatch({ type: 'SELECT_SQUARE', payload: square });

          // Calculate valid moves for this piece
          const moves = chess.moves({
            square: square as any,
            verbose: true,
          }) as any[];
          dispatch({
            type: 'SET_VALID_MOVES',
            payload: moves.map((move) => move.to as Square),
          });
        } else {
          // Clicking an invalid square, deselect
          dispatch({ type: 'SELECT_SQUARE', payload: null });
          dispatch({ type: 'SET_VALID_MOVES', payload: [] });
        }
      }
    } else {
      // No square was previously selected
      const piece = findPieceBySquare(square);
      if (piece && piece.color === state.currentTurn) {
        dispatch({ type: 'SELECT_SQUARE', payload: square });

        // Calculate valid moves for this piece
        const moves = chess.moves({
          square: square as any,
          verbose: true,
        }) as any[];
        dispatch({
          type: 'SET_VALID_MOVES',
          payload: moves.map((move) => move.to as Square),
        });
      }
    }
  };

  // Set up drop target for pieces
  const [, drop] = useDrop<any, any, any>(() => ({
    accept: 'piece',
    drop: (item: { fromPosition: Square; type: string }, monitor) => {
      const dropResult = monitor.getDropResult<{ toPosition: Square }>();
      if (dropResult && item.fromPosition !== dropResult.toPosition) {
        const from = item.fromPosition;
        const to = dropResult.toPosition;

        // Attempt to make the move
        const moveResult = chess.move({ from, to });

        if (moveResult) {
          dispatch({
            type: 'MAKE_MOVE',
            payload: {
              from,
              to,
              moveDetails: {
                from,
                to,
                piece: moveResult.piece as any,
                color: moveResult.color as PieceColor,
                captured: moveResult.captured as any,
                promotion: moveResult.promotion as any,
                san: moveResult.san,
                flags: moveResult.flags,
                timestamp: Date.now(),
              },
            },
          });
        }
      }
    },
  }));

  return (
    <div
      // @ts-ignore - React DnD ref type issues
      ref={drop}
      className="relative grid grid-cols-8 w-full h-auto max-w-[600px] mx-auto aspect-square border-2 border-gray-700 rounded-md overflow-hidden shadow-xl"
      style={{ aspectRatio: '1/1' }}
      aria-label="Chess board"
    >
      {renderBoard()}
    </div>
  );
};

export default Chessboard;
