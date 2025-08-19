import React, { useState } from 'react';

interface CounterProps {
  initialValue?: number;
  label: string;
}

const Counter: React.FC<CounterProps> = ({ initialValue = 0, label }) => {
  const [count, setCount] = useState<number>(initialValue);

  const increment = () => setCount(count + 1);
  const decrement = () => setCount(count - 1);
  const reset = () => setCount(initialValue);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={decrement}
          className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded transition duration-300"
          aria-label="Decrement"
        >
          -
        </button>
        <span className="text-3xl font-bold mx-4 dark:text-white">{count}</span>
        <button
          onClick={increment}
          className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded transition duration-300"
          aria-label="Increment"
        >
          +
        </button>
      </div>
      <button
        onClick={reset}
        className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200 py-2 px-4 rounded transition duration-300"
        aria-label="Reset"
      >
        Reset
      </button>
    </div>
  );
};

export default Counter;
