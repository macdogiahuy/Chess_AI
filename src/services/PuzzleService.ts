import axios from 'axios';
import { PuzzleData } from '../types/chess';

class PuzzleService {
  private readonly apiBaseUrl: string;

  constructor(
    apiBaseUrl: string = process.env.REACT_APP_PUZZLE_API ||
      'https://lichess.org/api',
  ) {
    this.apiBaseUrl = apiBaseUrl;
  }

  /**
   * Get a random puzzle from the API
   * @param ratings Optional rating range (e.g., 1200-1500)
   */
  async getRandomPuzzle(ratings?: string): Promise<PuzzleData> {
    try {
      const response = await axios.get(`${this.apiBaseUrl}/puzzle/daily`);
      return this.formatPuzzleData(response.data);
    } catch (error) {
      console.error('Failed to fetch puzzle:', error);
      // Return a fallback puzzle if API fails
      return this.getFallbackPuzzle();
    }
  }

  /**
   * Get a puzzle by ID
   * @param id Puzzle ID
   */
  async getPuzzleById(id: string): Promise<PuzzleData> {
    try {
      const response = await axios.get(`${this.apiBaseUrl}/puzzle/${id}`);
      return this.formatPuzzleData(response.data);
    } catch (error) {
      console.error(`Failed to fetch puzzle ${id}:`, error);
      return this.getFallbackPuzzle();
    }
  }

  /**
   * Format the puzzle data from the API to our internal format
   */
  private formatPuzzleData(apiData: any): PuzzleData {
    return {
      id: apiData.puzzle.id,
      fen: apiData.game.fen,
      moves: apiData.puzzle.solution,
      rating: apiData.puzzle.rating,
      themes: apiData.puzzle.themes,
      gameUrl: apiData.game.url,
      playerColor: apiData.puzzle.playerColor === 'white' ? 'w' : 'b',
      initialMove: {
        from: apiData.puzzle.initialMove.substring(0, 2),
        to: apiData.puzzle.initialMove.substring(2, 4),
        promotion:
          apiData.puzzle.initialMove.length > 4
            ? apiData.puzzle.initialMove[4]
            : undefined,
      },
    };
  }

  /**
   * Get a fallback puzzle in case the API fails
   */
  private getFallbackPuzzle(): PuzzleData {
    // A simple mate in 2 puzzle
    return {
      id: 'fallback1',
      fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1',
      moves: ['f1', 'f7', 'e8', 'e7'],
      rating: 1200,
      themes: ['mate', 'short'],
      playerColor: 'w',
      initialMove: {
        from: 'd1',
        to: 'f3',
      },
    };
  }

  /**
   * Verify if a move is correct according to the puzzle solution
   * @param puzzleData The puzzle data
   * @param moveIndex Current move index in the solution
   * @param from From square
   * @param to To square
   * @param promotion Optional promotion piece
   */
  verifyMove(
    puzzleData: PuzzleData,
    moveIndex: number,
    from: string,
    to: string,
    promotion?: string,
  ): boolean {
    if (moveIndex >= puzzleData.moves.length) return false;

    const expectedMove = puzzleData.moves[moveIndex];
    const expectedFrom = expectedMove.substring(0, 2);
    const expectedTo = expectedMove.substring(2, 4);
    const expectedPromotion =
      expectedMove.length > 4 ? expectedMove[4] : undefined;

    return (
      from === expectedFrom &&
      to === expectedTo &&
      promotion === expectedPromotion
    );
  }

  /**
   * Get the next computer move in the puzzle
   * @param puzzleData The puzzle data
   * @param moveIndex Current move index in the solution
   */
  getNextComputerMove(
    puzzleData: PuzzleData,
    moveIndex: number,
  ): { from: string; to: string; promotion?: string } | null {
    if (moveIndex >= puzzleData.moves.length) return null;

    const move = puzzleData.moves[moveIndex];
    return {
      from: move.substring(0, 2),
      to: move.substring(2, 4),
      promotion: move.length > 4 ? move[4] : undefined,
    };
  }

  /**
   * Calculate the new puzzle rating after solving
   * @param puzzleRating Puzzle rating
   * @param userRating User rating
   * @param success Whether the puzzle was solved successfully
   * @param timeTaken Time taken to solve in seconds
   */
  calculateRatingChange(
    puzzleRating: number,
    userRating: number,
    success: boolean,
    timeTaken: number,
  ): number {
    // K-factor determines how much the rating changes
    const kFactor = 32;

    // Expected score based on ELO formula
    const expectedScore =
      1 / (1 + Math.pow(10, (puzzleRating - userRating) / 400));

    // Actual score (1 for win, 0 for loss)
    const actualScore = success ? 1 : 0;

    // Time bonus: faster solutions get more points (up to 20% bonus)
    const timeBonus = success ? Math.max(0, 1 - timeTaken / 60) * 0.2 : 0;

    // Calculate rating change
    const ratingChange = Math.round(
      kFactor * (actualScore - expectedScore + timeBonus),
    );

    return ratingChange;
  }
}

// Create a singleton instance
const puzzleService = new PuzzleService();

export default puzzleService;
