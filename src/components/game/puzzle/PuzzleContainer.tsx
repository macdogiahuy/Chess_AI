import React, { useState } from 'react';
import { PuzzleProvider } from '../../../contexts/PuzzleContext';
import Puzzle from '../../puzzle/Puzzle';

const PuzzleContainer: React.FC = () => {
  const [rating, setRating] = useState<number>(1200);
  const [completedPuzzles, setCompletedPuzzles] = useState<number>(0);
  const [success, setSuccess] = useState<number>(0);
  const [failed, setFailed] = useState<number>(0);

  // Handle puzzle completion
  const handlePuzzleComplete = (succeeded: boolean, ratingChange?: number) => {
    setCompletedPuzzles((prev) => prev + 1);

    if (succeeded) {
      setSuccess((prev) => prev + 1);
      if (ratingChange) {
        setRating((prev) => prev + ratingChange);
      }
    } else {
      setFailed((prev) => prev + 1);
      if (ratingChange) {
        setRating((prev) => prev + ratingChange);
      }
    }
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="bg-purple-900 p-4 text-white">
        <h1 className="text-2xl font-bold">Puzzle Mode</h1>
        <p className="text-purple-200">
          Solve chess puzzles to improve your tactical skills
        </p>
      </div>

      {/* Stats bar */}
      <div className="bg-purple-800 p-3 text-white flex justify-between">
        <div className="text-center">
          <div className="text-sm text-purple-300">Rating</div>
          <div className="font-bold">{rating}</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-purple-300">Solved</div>
          <div className="font-bold">{completedPuzzles}</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-purple-300">Success</div>
          <div className="font-bold text-green-400">{success}</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-purple-300">Failed</div>
          <div className="font-bold text-red-400">{failed}</div>
        </div>
      </div>

      {/* Puzzle content */}
      <div className="p-4">
        <PuzzleProvider>
          <Puzzle onComplete={handlePuzzleComplete} />
        </PuzzleProvider>
      </div>
    </div>
  );
};

export default PuzzleContainer;
