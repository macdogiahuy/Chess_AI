import React, { useEffect, useState } from 'react';
import { useDrop } from 'react-dnd';
import {
  coordsToSquare,
  getCurrentTurn,
  getGameStatus,
  getPieces,
  getValidMoves,
  isGameOver,
  makeMove,
  PiecePosition,
} from '../utils/chessLogic';
import Piece from './Piece';

interface ChessboardProps {
  onMove?: (from: string, to: string, promotion?: string) => void;
}

const Chessboard: React.FC<ChessboardProps> = ({ onMove }) => {
  // State for the chess pieces
  const [pieces, setPieces] = useState<PiecePosition[]>([]);
  // State for the selected square
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  // State for valid moves
  const [validMoves, setValidMoves] = useState<string[]>([]);
  // State for the last move
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null,
  );
  // State for the current turn
  const [currentTurn, setCurrentTurn] = useState<'w' | 'b'>('w');
  // State for game status
  const [gameStatus, setGameStatus] = useState<string>('Ongoing');

  // Update the board after each move
  useEffect(() => {
    // Get all pieces and their positions
    setPieces(getPieces());
    // Update the current turn
    setCurrentTurn(getCurrentTurn());
    // Check if the game is over
    if (isGameOver()) {
      setGameStatus(getGameStatus());
    }
  }, [lastMove]);

  // Handle selecting a square
  const handleSquareClick = (square: string) => {
    // If a piece is already selected
    if (selectedSquare) {
      // If the clicked square is a valid move, make the move
      if (validMoves.includes(square)) {
        const result = makeMove(selectedSquare, square);
        if (result) {
          setLastMove({ from: selectedSquare, to: square });
          // Call the onMove callback if provided
          if (onMove) {
            onMove(selectedSquare, square);
          }
        }
      }
      // Clear selection and valid moves
      setSelectedSquare(null);
      setValidMoves([]);
    } else {
      // Find if there's a piece on the clicked square
      const piece = pieces.find((p) => p.square === square);
      // If there's a piece and it's the current player's turn
      if (piece && piece.color === currentTurn) {
        setSelectedSquare(square);
        setValidMoves(getValidMoves(square));
      }
    }
  };

  // Setup drop functionality
  const [, drop] = useDrop({
    accept: 'piece',
    drop: (item: { fromPosition: string }, monitor) => {
      const dropResult = monitor.getDropResult<{ toPosition: string }>();
      if (dropResult) {
        const result = makeMove(item.fromPosition, dropResult.toPosition);
        if (result) {
          setLastMove({ from: item.fromPosition, to: dropResult.toPosition });
          // Call the onMove callback if provided
          if (onMove) {
            onMove(item.fromPosition, dropResult.toPosition);
          }
        }
      }
    },
  });

  // Generate the chessboard squares
  const renderSquare = (i: number) => {
    const row = Math.floor(i / 8);
    const col = i % 8;
    const square = coordsToSquare(row, col);
    const isBlack = (row + col) % 2 === 1;
    const piece = pieces.find((p) => p.square === square);

    // Determine if this square is part of the last move
    const isLastMoveFrom = lastMove && lastMove.from === square;
    const isLastMoveTo = lastMove && lastMove.to === square;

    // Determine if this square is selected or a valid move
    const isSelected = selectedSquare === square;
    const isValidMove = validMoves.includes(square);

    return (
      <div
        key={i}
        className={`relative w-1/8 h-1/8 flex items-center justify-center transition-all duration-200
                  ${isBlack ? 'bg-pink-300/70' : 'bg-amber-50/90'}
                  ${isSelected ? 'ring-4 ring-blue-500 z-10' : ''}
                  ${
                    isValidMove
                      ? 'ring-4 ring-green-500 z-10 cursor-pointer'
                      : ''
                  }
                  ${isLastMoveFrom || isLastMoveTo ? 'bg-pink-400/50' : ''}
                  hover:opacity-90`}
        onClick={() => handleSquareClick(square)}
        data-square={square}
      >
        {/* Display rank and file labels on the edges */}
        {col === 0 && (
          <div className="absolute left-1 top-0 text-xs font-bold">
            {8 - row}
          </div>
        )}
        {row === 7 && (
          <div className="absolute right-1 bottom-0 text-xs font-bold">
            {String.fromCharCode(97 + col)}
          </div>
        )}

        {/* Render piece if there is one */}
        {piece && (
          <Piece piece={piece} isMyTurn={piece.color === currentTurn} />
        )}
      </div>
    );
  };

  // Create an 8x8 grid of squares
  const squares = [];
  for (let i = 0; i < 64; i++) {
    squares.push(renderSquare(i));
  }

  // Player information display
  const PlayerInfo = ({ isTop = false }: { isTop?: boolean }) => {
    const playerName = isTop ? 'Kebab' : 'Guest8789240872';
    const rating = isTop ? '(300)' : '(400)';

    return (
      <div className="flex items-center justify-between py-2 px-3 bg-gray-800 rounded-lg mb-2">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-gray-700 mr-3 flex items-center justify-center">
            {isTop ? 'K' : 'G'}
          </div>
          <div>
            <div className="text-white font-medium">
              {playerName} {rating}
            </div>
            <div className="text-gray-400 text-xs">
              {isTop ? 'Black' : 'White'}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      <PlayerInfo isTop={true} />

      <div
        ref={drop as any}
        className="grid grid-cols-8 border-2 border-gray-800 shadow-xl overflow-hidden"
        style={{
          width: '100%',
          aspectRatio: '1/1',
          maxWidth: '600px',
        }}
      >
        {squares}
      </div>

      <PlayerInfo isTop={false} />

      <div className="text-right mt-2">
        <button className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm flex items-center ml-auto">
          <span className="mr-2">💻</span> Chơi với Bot
        </button>
      </div>
    </div>
  );
};

export default Chessboard;
