import { Chess } from 'chess.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Move, PieceColor, PieceType, Square } from '../types/chess';

interface UseAIProps {
  level?: number; // 1-10, độ khó của AI
  delay?: number; // Thời gian suy nghĩ (ms)
  onMoveMade?: (move: Move) => void; // Callback khi AI đã đi
  isAITurn?: boolean; // Có phải lượt của AI không
  fen?: string; // Vị trí hiện tại dạng FEN
  aiColor?: PieceColor; // Màu quân của AI (w/b)
}

/**
 * Hook xử lý AI đi quân cờ vua
 * Hỗ trợ nhiều cấp độ khó, tích hợp với Stockfish
 */
export const useAI = ({
  level = 3,
  delay = 500,
  onMoveMade,
  isAITurn = false,
  fen,
  aiColor = 'b',
}: UseAIProps) => {
  const [isThinking, setIsThinking] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(level);
  const [lastEvaluation, setLastEvaluation] = useState<number>(0);
  const workerRef = useRef<Worker | null>(null);
  const moveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Chuyển đổi từ định dạng ChessJS sang định dạng Move của ứng dụng
  const mapChessJSMoveToMove = useCallback((chessJSMove: any): Move => {
    return {
      from: chessJSMove.from as Square,
      to: chessJSMove.to as Square,
      piece: chessJSMove.piece as PieceType,
      color: chessJSMove.color as PieceColor,
      captured: chessJSMove.captured as PieceType | undefined,
      promotion: chessJSMove.promotion as PieceType | undefined,
      san: chessJSMove.san,
      flags: chessJSMove.flags,
      timestamp: Date.now(),
    };
  }, []);

  /**
   * Tạo nước đi mở đầu (opening book)
   * Trong thực tế, chúng ta sẽ có một database các nước đi mở đầu phổ biến
   */
  const getOpeningMove = useCallback((fen: string): Move | null => {
    // Đây chỉ là mô phỏng, trong thực tế chúng ta sẽ có database các nước đi mở đầu
    const openingMoves: Record<string, Move> = {
      // Ví dụ một số nước đi mở đầu
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1': {
        from: 'e2',
        to: 'e4',
        piece: 'p',
        color: 'w',
        san: 'e4',
        flags: 'b',
        timestamp: Date.now(),
      },
      // Thêm các nước đi mở đầu khác...
    };

    return openingMoves[fen] || null;
  }, []);

  /**
   * Đánh giá vị trí hiện tại
   * Trả về điểm số từ góc nhìn của AI (số dương là AI tốt hơn)
   */
  const evaluatePosition = useCallback(
    (fen: string): number => {
      // Đây là một đánh giá đơn giản. Trong thực tế, Stockfish sẽ làm điều này
      const chess = new Chess(fen);

      if (chess.isCheckmate()) {
        // Nếu trắng bị chiếu hết và AI là đen, AI thắng
        return chess.turn() === 'w' && aiColor === 'b' ? 10000 : -10000;
      }

      if (chess.isDraw()) {
        return 0; // Hòa
      }

      // Đếm quân đơn giản (trong thực tế, Stockfish phức tạp hơn nhiều)
      const board = chess.board();
      let score = 0;

      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const piece = board[row][col];
          if (!piece) continue;

          let pieceValue = 0;
          switch (piece.type) {
            case 'p':
              pieceValue = 1;
              break; // Tốt
            case 'n':
              pieceValue = 3;
              break; // Mã
            case 'b':
              pieceValue = 3.25;
              break; // Tượng
            case 'r':
              pieceValue = 5;
              break; // Xe
            case 'q':
              pieceValue = 9;
              break; // Hậu
            case 'k':
              pieceValue = 100;
              break; // Vua
          }

          // Tính điểm: quân trắng thì cộng, quân đen thì trừ
          score += piece.color === 'w' ? pieceValue : -pieceValue;
        }
      }

      // Đảo dấu nếu AI chơi trắng
      return aiColor === 'b' ? -score : score;
    },
    [aiColor],
  );

  // Khởi tạo Stockfish Web Worker
  useEffect(() => {
    // Trong môi trường thực tế, sẽ tạo worker từ file stockfish.js
    // Hiện tại chúng ta giả lập worker

    if (typeof window !== 'undefined' && window.Worker) {
      try {
        // Giả định là đã có file stockfish.js trong thư mục public
        // const worker = new Worker('/stockfish.js');
        // workerRef.current = worker;
        // worker.onmessage = (e) => {
        //   const message = e.data;
        //
        //   // Xử lý các phản hồi từ Stockfish
        //   if (message.includes('bestmove')) {
        //     // Xử lý bestmove
        //   } else if (message.includes('info depth') && message.includes('score')) {
        //     // Xử lý evaluation
        //   }
        // };
        //
        // // Khởi tạo Stockfish
        // worker.postMessage('uci');
        // worker.postMessage('isready');
      } catch (error) {
        console.error('Failed to initialize Stockfish worker:', error);
      }
    }

    // Dọn dẹp khi unmount
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
      if (moveTimeoutRef.current) {
        clearTimeout(moveTimeoutRef.current);
        moveTimeoutRef.current = null;
      }
    };
  }, []);

  // Thay đổi cấp độ AI
  const changeLevel = useCallback((newLevel: number) => {
    const validLevel = Math.max(1, Math.min(10, newLevel));
    setCurrentLevel(validLevel);

    // Cài đặt skill level cho Stockfish (thực tế)
    if (workerRef.current) {
      workerRef.current.postMessage(
        `setoption name Skill Level value ${validLevel * 2}`,
      );
    }
  }, []);

  // Tìm nước đi tốt nhất
  const findBestMove = useCallback(
    async (chess: Chess, depth: number): Promise<Move | null> => {
      try {
        // Kiểm tra xem có thể sử dụng nước đi từ opening book không
        const openingMove = getOpeningMove(chess.fen());
        if (openingMove && currentLevel > 3) {
          // Các cấp độ cao sẽ sử dụng opening book khi có thể
          return openingMove;
        }

        // Đối với ứng dụng thực tế, gọi API Stockfish
        // Tạm thời, chúng ta sẽ chọn nước đi ngẫu nhiên dựa theo cấp độ

        // Lấy tất cả nước đi hợp lệ
        const moves = chess.moves({ verbose: true }) as any[];

        if (moves.length === 0) return null;

        // Mô phỏng AI suy nghĩ
        await new Promise((resolve) => setTimeout(resolve, delay));

        // Cấp độ cao hơn sẽ ưu tiên các nước tấn công và capture
        if (currentLevel >= 5) {
          // Ưu tiên nước đi tốt (chiếu, bắt quân, phong cấp, v.v.)
          const checkMoves = moves.filter((move) => move.san.includes('+'));
          const captureMoves = moves.filter((move) => move.flags.includes('c'));
          const promotionMoves = moves.filter((move) =>
            move.flags.includes('p'),
          );

          if (checkMoves.length > 0 && Math.random() < 0.8) {
            const randomIndex = Math.floor(Math.random() * checkMoves.length);
            return mapChessJSMoveToMove(checkMoves[randomIndex]);
          }

          if (promotionMoves.length > 0 && Math.random() < 0.9) {
            const randomIndex = Math.floor(
              Math.random() * promotionMoves.length,
            );
            return mapChessJSMoveToMove(promotionMoves[randomIndex]);
          }

          if (captureMoves.length > 0 && Math.random() < 0.7) {
            const randomIndex = Math.floor(Math.random() * captureMoves.length);
            return mapChessJSMoveToMove(captureMoves[randomIndex]);
          }
        }

        // Cấp độ càng thấp, càng đi ngẫu nhiên
        const randomFactor = 1 - currentLevel / 10;

        if (Math.random() < randomFactor) {
          const randomIndex = Math.floor(Math.random() * moves.length);
          return mapChessJSMoveToMove(moves[randomIndex]);
        }

        // Giả lập AI đang suy nghĩ
        // Trong ứng dụng thực tế, sẽ sử dụng API Stockfish để tính toán nước đi tốt nhất
        const bestMoveIndex = Math.floor(
          Math.random() * Math.min(moves.length, 3),
        );
        return mapChessJSMoveToMove(moves[bestMoveIndex]);
      } catch (error) {
        console.error('AI error:', error);
        return null;
      }
    },
    [currentLevel, delay, getOpeningMove, mapChessJSMoveToMove],
  );

  // Khi đến lượt AI, tìm và thực hiện nước đi
  useEffect(() => {
    let isMounted = true;

    const makeAIMove = async () => {
      if (!isAITurn || isThinking || !fen) return;

      try {
        setIsThinking(true);

        // Tạo bàn cờ từ FEN hiện tại
        const chess = new Chess(fen);

        // Nếu trò chơi đã kết thúc, không đi tiếp
        if (chess.isGameOver()) {
          setIsThinking(false);
          return;
        }

        // Tính toán độ sâu dựa trên cấp độ (1-5)
        const depth = Math.ceil(currentLevel / 2);

        // Đánh giá vị trí hiện tại
        const evaluation = evaluatePosition(fen);
        setLastEvaluation(evaluation);

        // Tìm nước đi tốt nhất
        const bestMove = await findBestMove(chess, depth);

        if (bestMove && isMounted && onMoveMade) {
          // Thêm một chút delay để cảm giác AI đang "suy nghĩ"
          moveTimeoutRef.current = setTimeout(() => {
            // Thông báo nước đi đã được thực hiện
            onMoveMade(bestMove);
            setIsThinking(false);
          }, 300);
        } else if (isMounted) {
          setIsThinking(false);
        }
      } catch (error) {
        console.error('AI move error:', error);
        if (isMounted) {
          setIsThinking(false);
        }
      }
    };

    // Thêm một chút delay để UI cập nhật trước
    const timer = setTimeout(() => {
      makeAIMove();
    }, 300);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (moveTimeoutRef.current) {
        clearTimeout(moveTimeoutRef.current);
      }
    };
  }, [
    isAITurn,
    fen,
    currentLevel,
    onMoveMade,
    findBestMove,
    evaluatePosition,
    isThinking,
  ]);

  return {
    isThinking,
    level: currentLevel,
    changeLevel,
    evaluatePosition,
    lastEvaluation,
    getOpeningMove,
  };
};
