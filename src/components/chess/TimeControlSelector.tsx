import React, { useState } from 'react';
import {
  TIME_CONTROL_PRESETS,
  useTimeControl,
} from '../../contexts/TimeControlContext';

interface TimeControlSelectorProps {
  onClose?: () => void;
  showTitle?: boolean;
  compact?: boolean;
}

const TimeControlSelector: React.FC<TimeControlSelectorProps> = ({
  onClose,
  showTitle = true,
  compact = false,
}) => {
  const { selectedTimeControl, setTimeControl } = useTimeControl();
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (index: number) => {
    setTimeControl(TIME_CONTROL_PRESETS[index]);
    setIsOpen(false);
    if (onClose) onClose();
  };

  return (
    <div className="relative">
      {showTitle && (
        <div className="text-sm font-medium text-gray-400 mb-1">
          Time Control
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-3 py-2 bg-gray-700 
          hover:bg-gray-600 text-white rounded-md transition-colors
          ${compact ? 'text-sm' : 'text-base'}`}
      >
        <span>{selectedTimeControl.name}</span>
        <span className="ml-2">▼</span>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-gray-800 rounded-md shadow-lg py-1 max-h-60 overflow-auto">
          {TIME_CONTROL_PRESETS.map((preset, index) => (
            <button
              key={index}
              onClick={() => handleSelect(index)}
              className={`w-full text-left px-3 py-2 hover:bg-gray-700 transition-colors
                ${
                  selectedTimeControl.minutes === preset.minutes &&
                  selectedTimeControl.increment === preset.increment
                    ? 'bg-blue-900'
                    : ''
                }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">{preset.name}</span>
                <span className="text-sm text-gray-400">
                  {preset.minutes > 0 && `${preset.minutes}m`}
                  {preset.increment > 0 && ` + ${preset.increment}s`}
                  {preset.minutes === 0 &&
                    preset.increment === 0 &&
                    'Unlimited'}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimeControlSelector;
