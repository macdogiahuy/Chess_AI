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
    <div className="bg-white shadow-md rounded-lg p-6 my-4">
      <h2 className="text-xl font-semibold text-gray-700 mb-4">{label}</h2>
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={decrement}
          className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded transition duration-300"
        >
          -
        </button>
        <span className="text-2xl font-bold mx-4">{count}</span>
        <button 
          onClick={increment}
          className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded transition duration-300"
        >
          +
        </button>
      </div>
      <button 
        onClick={reset}
        className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded transition duration-300"
      >
        Reset
      </button>
    </div>
  );
};

export default Counter;
