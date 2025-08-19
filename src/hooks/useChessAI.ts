import { useCallback, useEffect, useState } from 'react';
import { useGameContext } from '../contexts/GameContext';
import stockfishService from '../services/stockfishService';
import { PieceColor, PieceType, Square } from '../types/chess';
import { StockfishEvaluation } from '../types/stockfish';
import { useAI } from './useAI';
import { useChessboard } from './useChessboard';

// Độ khó của AI
export type AIDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

// Interface cho các tùy chọn AI
interface AIOptions {
  enabled: boolean;
  playingAs: PieceColor;
  difficulty: AIDifficulty;
  thinkingTime: number; // Thời gian suy nghĩ tính bằng ms
  useStockfish: boolean; // Sử dụng Stockfish hay không
}

// Map độ khó sang mức độ số (1-10)
const difficultyToLevel = {
  easy: 2,
  medium: 5,
  hard: 7,
  expert: 10,
};

/**
 * Custom hook để quản lý AI trong trò chơi cờ vua
 * @param initialOptions Tùy chọn ban đầu cho AI
 * @returns Các hàm và trạng thái để tương tác với AI
 */
export const useChessAI = (initialOptions: Partial<AIOptions> = {}) => {
  const { chess } = useGameContext();
  const { makeMove, currentTurn, gameStatus } = useChessboard();

  // Merge với các tùy chọn mặc định
  const defaultOptions: AIOptions = {
    enabled: false,
    playingAs: 'b',
    difficulty: 'medium',
    thinkingTime: 1000,
    useStockfish: true,
  };

  const [options, setOptions] = useState<AIOptions>({
    ...defaultOptions,
    ...initialOptions,
  });

  const [isThinking, setIsThinking] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState<number | null>(null);
  const [stockfishAvailable, setStockfishAvailable] = useState(false);
  const [stockfishEvaluation, setStockfishEvaluation] =
    useState<StockfishEvaluation | null>(null);
  const [initializing, setInitializing] = useState(true);

  // Chuyển đổi độ khó sang level (1-10)
  const difficultyLevel = difficultyToLevel[options.difficulty];

  // Sử dụng hook AI nâng cao
  const ai = useAI({
    level: difficultyLevel,
    delay: options.thinkingTime,
    isAITurn: false, // Chúng ta sẽ quản lý turn bằng useEffect riêng
    fen: chess?.fen(),
    aiColor: options.playingAs,
  });

  // Hàm đánh giá giá trị quân cờ
  const capturePieceValue = (piece: string): number => {
    const values: Record<string, number> = {
      p: 1,
      n: 3,
      b: 3,
      r: 5,
      q: 9,
      k: 0,
    };
    return values[piece] || 0;
  };

  // Bật/tắt AI
  const toggleAI = useCallback(() => {
    setOptions((prev) => ({
      ...prev,
      enabled: !prev.enabled,
    }));
  }, []);

  // Thay đổi bên chơi của AI
  const setAIColor = useCallback((color: PieceColor) => {
    setOptions((prev) => ({
      ...prev,
      playingAs: color === 'w' ? 'b' : 'w', // AI chơi màu ngược lại với người dùng
    }));
  }, []);

  // Đặt độ khó cho AI
  const setDifficulty = useCallback(
    (difficulty: AIDifficulty) => {
      setOptions((prev) => ({
        ...prev,
        difficulty,
        // Điều chỉnh thời gian suy nghĩ dựa trên độ khó
        thinkingTime:
          difficulty === 'easy'
            ? 500
            : difficulty === 'medium'
            ? 1000
            : difficulty === 'hard'
            ? 2000
            : 3000,
      }));

      // Cập nhật level cho AI nâng cao
      ai.changeLevel(difficultyToLevel[difficulty]);
    },
    [ai],
  );

  // Bật/tắt Stockfish
  const toggleStockfish = useCallback(() => {
    setOptions((prev) => ({
      ...prev,
      useStockfish: !prev.useStockfish,
    }));
  }, []);

  // Khởi tạo Stockfish
  useEffect(() => {
    let mounted = true;

    if (options.useStockfish) {
      setInitializing(true);

      stockfishService
        .init()
        .then((success) => {
          if (mounted) {
            setStockfishAvailable(success);
            setInitializing(false);
          }
        })
        .catch(() => {
          if (mounted) {
            setStockfishAvailable(false);
            setInitializing(false);
          }
        });
    } else {
      setStockfishAvailable(false);
      setInitializing(false);
    }

    return () => {
      mounted = false;
      stockfishService.dispose();
    };
  }, [options.useStockfish]);

  // Khi vị trí thay đổi, cập nhật Stockfish
  useEffect(() => {
    if (!stockfishAvailable || !options.useStockfish || !chess) return;

    const fen = chess.fen();
    stockfishService.setPosition(fen);

    // Phân tích vị trí mới
    stockfishService.analyze(
      {
        depth: Math.min(15, 5 + difficultyLevel),
        skill: difficultyLevel * 2,
        showWDL: true,
      },
      (evaluation) => {
        setStockfishEvaluation(evaluation);
      },
    );

    return () => {
      stockfishService.stop();
    };
  }, [chess, difficultyLevel, stockfishAvailable, options.useStockfish]);

  // Tìm nước đi tốt nhất với Stockfish
  const findBestMoveWithStockfish = useCallback((): Promise<{
    from: Square;
    to: Square;
    promotion?: PieceType;
  } | null> => {
    if (!stockfishAvailable || !options.useStockfish || !chess) {
      return Promise.resolve(null);
    }

    return new Promise((resolve) => {
      const fen = chess.fen();
      stockfishService.setPosition(fen);

      stockfishService.findBestMove(
        {
          depth: Math.min(15, 5 + difficultyLevel),
          skill: difficultyLevel * 2,
        },
        (bestMove) => {
          if (bestMove) {
            const from = bestMove.substring(0, 2) as Square;
            const to = bestMove.substring(2, 4) as Square;
            const promotion =
              bestMove.length > 4 ? (bestMove[4] as PieceType) : undefined;

            resolve({ from, to, promotion });
          } else {
            resolve(null);
          }
        },
      );
    });
  }, [chess, difficultyLevel, stockfishAvailable, options.useStockfish]);

  // Hàm tính nước đi tốt nhất cho AI
  const calculateBestMove = useCallback(async (): Promise<{
    from: Square;
    to: Square;
    promotion?: PieceType;
  } | null> => {
    try {
      // Nếu có Stockfish và người dùng chọn sử dụng nó
      if (stockfishAvailable && options.useStockfish) {
        return await findBestMoveWithStockfish();
      }

      // Ngược lại, sử dụng AI thông thường
      // Lấy tất cả các nước đi hợp lệ
      const moves = chess.moves({ verbose: true }) as any[];

      if (moves.length === 0) return null;

      // Mô phỏng độ khó của AI bằng cách chọn nước đi tốt hơn cho độ khó cao hơn
      let selectedMove;

      switch (options.difficulty) {
        case 'easy':
          // Chọn ngẫu nhiên từ tất cả các nước đi
          selectedMove = moves[Math.floor(Math.random() * moves.length)];
          break;

        case 'medium': {
          // Ưu tiên ăn quân hơn (50% khả năng chọn nước ăn quân nếu có)
          const captureMoves = moves.filter((move: any) =>
            move.flags.includes('c'),
          );

          if (captureMoves.length > 0 && Math.random() > 0.5) {
            selectedMove =
              captureMoves[Math.floor(Math.random() * captureMoves.length)];
          } else {
            selectedMove = moves[Math.floor(Math.random() * moves.length)];
          }
          break;
        }

        case 'hard':
        case 'expert': {
          // Mô phỏng đánh giá vị trí
          // Trong triển khai thực tế, sẽ sử dụng engine cờ vua thực sự

          // Giả lập đánh giá đơn giản: ưu tiên ăn quân và nước chiếu
          const checkMoves = moves.filter((move: any) =>
            move.san.includes('+'),
          );
          const captureMoves = moves.filter((move: any) =>
            move.flags.includes('c'),
          );

          if (checkMoves.length > 0) {
            // Ưu tiên nước chiếu
            selectedMove =
              checkMoves[Math.floor(Math.random() * checkMoves.length)];
          } else if (captureMoves.length > 0) {
            // Ưu tiên ăn quân có giá trị cao nhất
            selectedMove = captureMoves.reduce((best: any, current: any) => {
              const currentValue = capturePieceValue(
                current.captured as string,
              );
              const bestValue = best
                ? capturePieceValue(best.captured as string)
                : -1;
              return currentValue > bestValue ? current : best;
            }, null);
          } else {
            // Chọn ngẫu nhiên
            selectedMove = moves[Math.floor(Math.random() * moves.length)];
          }
          break;
        }

        default:
          selectedMove = moves[Math.floor(Math.random() * moves.length)];
      }

      if (!selectedMove) return null;

      // Mô phỏng đánh giá vị trí
      const randomEval = (Math.random() * 2 - 1) * 0.5; // Giá trị từ -0.5 đến 0.5
      const captureBonus = selectedMove.captured
        ? capturePieceValue(selectedMove.captured as string) * 0.1
        : 0;
      const checkBonus = selectedMove.flags.includes('e') ? 0.3 : 0;

      const evaluation = randomEval + captureBonus + checkBonus;
      setLastEvaluation(evaluation);

      return {
        from: selectedMove.from as Square,
        to: selectedMove.to as Square,
        promotion: selectedMove.promotion as PieceType | undefined,
      };
    } catch (error) {
      console.error('Error calculating AI move:', error);
      return null;
    }
  }, [
    chess,
    options.difficulty,
    options.useStockfish,
    stockfishAvailable,
    findBestMoveWithStockfish,
  ]);

  // Thực hiện nước đi của AI
  const makeAIMove = useCallback(async () => {
    // Chỉ di chuyển nếu trò chơi đang diễn ra (ongoing hoặc check)
    const isGameInProgress = gameStatus === 'ongoing' || gameStatus === 'check';

    if (isThinking || !options.enabled || !isGameInProgress) return;

    setIsThinking(true);

    try {
      // Mô phỏng thời gian suy nghĩ
      await new Promise((resolve) =>
        setTimeout(resolve, Math.max(300, options.thinkingTime / 3)),
      );

      // Sử dụng hook AI nâng cao nếu đang dùng Stockfish hoặc độ khó cao
      if (options.useStockfish && stockfishAvailable) {
        const bestMove = await findBestMoveWithStockfish();
        if (bestMove) {
          makeMove(bestMove.from, bestMove.to, bestMove.promotion);
        }
      } else {
        const bestMove = await calculateBestMove();
        if (bestMove) {
          makeMove(bestMove.from, bestMove.to, bestMove.promotion);
        }
      }
    } catch (error) {
      console.error('Error making AI move:', error);
    } finally {
      setIsThinking(false);
    }
  }, [
    isThinking,
    options.enabled,
    options.thinkingTime,
    options.useStockfish,
    gameStatus,
    calculateBestMove,
    makeMove,
    stockfishAvailable,
    findBestMoveWithStockfish,
  ]);

  // Theo dõi lượt đi và tự động thực hiện nước đi của AI
  useEffect(() => {
    // Kiểm tra xem có phải lượt của AI không
    const isGameInProgress = gameStatus === 'ongoing' || gameStatus === 'check';

    if (
      options.enabled &&
      currentTurn === options.playingAs &&
      isGameInProgress &&
      !isThinking
    ) {
      // Thêm một chút độ trễ để cảm giác tự nhiên hơn
      const timer = setTimeout(() => {
        makeAIMove();
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [
    options.enabled,
    options.playingAs,
    currentTurn,
    gameStatus,
    isThinking,
    makeAIMove,
  ]);

  // Chuyển đổi đánh giá Stockfish thành số (centipawns)
  const getEvaluationScore = useCallback((): number | null => {
    if (stockfishEvaluation) {
      const { score } = stockfishEvaluation;

      if (score.type === 'mate') {
        // Mate trong N nước (+/-)
        return score.value > 0 ? 10000 - score.value : -10000 - score.value;
      } else {
        // Centipawns
        return score.value / 100; // Chuyển đổi thành pawns
      }
    }

    return ai.lastEvaluation;
  }, [stockfishEvaluation, ai.lastEvaluation]);

  // Chuyển đổi đánh giá thành chuỗi hiển thị
  const getEvaluationString = useCallback((): string => {
    if (stockfishEvaluation) {
      const { score, wdl } = stockfishEvaluation;

      if (score.type === 'mate') {
        // Mate trong N nước
        return score.value > 0
          ? `Chiếu hết trong ${score.value} nước`
          : `Bị chiếu hết trong ${Math.abs(score.value)} nước`;
      } else {
        // Centipawns và xác suất thắng/hòa/thua
        const pawns = score.value / 100;
        const scoreText = pawns > 0 ? `+${pawns.toFixed(2)}` : pawns.toFixed(2);

        if (wdl) {
          const win = Math.round(wdl.win / 10);
          const draw = Math.round(wdl.draw / 10);
          const loss = Math.round(wdl.loss / 10);
          return `${scoreText} (Thắng: ${win}%, Hòa: ${draw}%, Thua: ${loss}%)`;
        }

        return scoreText;
      }
    }

    return ai.lastEvaluation
      ? ai.lastEvaluation > 0
        ? `+${ai.lastEvaluation.toFixed(1)}`
        : ai.lastEvaluation.toFixed(1)
      : '0.0';
  }, [stockfishEvaluation, ai.lastEvaluation]);

  return {
    isAIEnabled: options.enabled,
    aiColor: options.playingAs,
    difficulty: options.difficulty,
    isThinking: isThinking || ai.isThinking || initializing,
    useStockfish: options.useStockfish && stockfishAvailable,
    stockfishAvailable,
    evaluation: getEvaluationScore(),
    evaluationString: getEvaluationString(),
    toggleAI,
    setAIColor,
    setDifficulty,
    toggleStockfish,
    makeAIMove,
    isInitializing: initializing,
  };
};

export default useChessAI;
