import React, { useState } from 'react';
import {
  BoardThemeOption,
  ThemeOption,
  useSettings,
} from '../../contexts/SettingsContext';
import { useTimeControl } from '../../contexts/TimeControlContext';
import TimeControlSelector from '../chess/TimeControlSelector';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings } = useSettings();
  const { selectedTimeControl } = useTimeControl();

  // Temporary settings state for this dialog
  const [tempSettings, setTempSettings] = useState(settings);

  // Handle save settings
  const handleSave = () => {
    updateSettings(tempSettings);
    onClose();
  };

  // Handle cancel
  const handleCancel = () => {
    setTempSettings(settings); // Reset to current settings
    onClose();
  };

  // Handle change for boolean settings
  const handleBooleanChange = (key: keyof typeof settings) => {
    setTempSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Handle theme change
  const handleThemeChange = (theme: string) => {
    setTempSettings((prev) => ({
      ...prev,
      theme: theme as ThemeOption,
    }));
  };

  // Handle board theme change
  const handleBoardThemeChange = (boardTheme: string) => {
    setTempSettings((prev) => ({
      ...prev,
      boardTheme: boardTheme as BoardThemeOption,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg shadow-xl w-full max-w-md text-white">
        <div className="border-b border-gray-700 p-4">
          <h2 className="text-xl font-bold">Settings</h2>
        </div>

        <div className="p-4 max-h-[70vh] overflow-y-auto">
          {/* Game Settings Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
              Game Settings
            </h3>

            {/* Time Control */}
            <div className="mb-4">
              <label className="block text-gray-300 mb-1">Time Control</label>
              <TimeControlSelector />
              <p className="text-xs text-gray-400 mt-1">
                Current: {selectedTimeControl.name}
                {selectedTimeControl.minutes > 0 &&
                  ` (${selectedTimeControl.minutes}m`}
                {selectedTimeControl.increment > 0 &&
                  ` + ${selectedTimeControl.increment}s)`}
                {selectedTimeControl.minutes === 0 &&
                  selectedTimeControl.increment === 0 &&
                  ' (Unlimited)'}
              </p>
            </div>

            {/* Auto Queen */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <label className="text-gray-300">Auto Queen Promotion</label>
                <p className="text-xs text-gray-400">
                  Automatically promote pawns to queens
                </p>
              </div>
              <div className="relative inline-block w-12 align-middle select-none">
                <input
                  type="checkbox"
                  id="autoQueen"
                  className="sr-only"
                  checked={tempSettings.autoQueen}
                  onChange={() => handleBooleanChange('autoQueen')}
                />
                <label
                  htmlFor="autoQueen"
                  className={`block overflow-hidden h-6 rounded-full bg-gray-700 cursor-pointer
                    ${tempSettings.autoQueen ? 'bg-blue-600' : ''}`}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white transform transition-transform
                      ${
                        tempSettings.autoQueen
                          ? 'translate-x-6'
                          : 'translate-x-0'
                      }`}
                  ></span>
                </label>
              </div>
            </div>

            {/* Sounds */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <label className="text-gray-300">Game Sounds</label>
                <p className="text-xs text-gray-400">
                  Play sounds for moves and events
                </p>
              </div>
              <div className="relative inline-block w-12 align-middle select-none">
                <input
                  type="checkbox"
                  id="soundEnabled"
                  className="sr-only"
                  checked={tempSettings.soundEnabled}
                  onChange={() => handleBooleanChange('soundEnabled')}
                />
                <label
                  htmlFor="soundEnabled"
                  className={`block overflow-hidden h-6 rounded-full bg-gray-700 cursor-pointer
                    ${tempSettings.soundEnabled ? 'bg-blue-600' : ''}`}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white transform transition-transform
                      ${
                        tempSettings.soundEnabled
                          ? 'translate-x-6'
                          : 'translate-x-0'
                      }`}
                  ></span>
                </label>
              </div>
            </div>
          </div>

          {/* Board Settings Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
              Board Settings
            </h3>

            {/* Board Theme */}
            <div className="mb-4">
              <label className="block text-gray-300 mb-1">Board Theme</label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {[
                  'classic',
                  'wooden',
                  'blue',
                  'green',
                  'purple',
                  'tournament',
                ].map((theme) => (
                  <button
                    key={theme}
                    className={`p-2 rounded border
                      ${
                        tempSettings.boardTheme === theme
                          ? 'border-blue-500 ring-2 ring-blue-500'
                          : 'border-gray-700'
                      }`}
                    onClick={() => handleBoardThemeChange(theme)}
                  >
                    <div
                      className={`w-full h-8 bg-gradient-to-r 
                      ${theme === 'classic' && 'from-amber-200 to-amber-800'}
                      ${theme === 'wooden' && 'from-amber-600 to-amber-900'}
                      ${theme === 'blue' && 'from-sky-300 to-sky-800'}
                      ${theme === 'green' && 'from-emerald-300 to-emerald-800'}
                      ${theme === 'purple' && 'from-purple-300 to-purple-800'}
                      ${theme === 'tournament' && 'from-green-600 to-green-900'}
                      rounded`}
                    ></div>
                    <div className="text-xs mt-1 capitalize text-center">
                      {theme}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Show Coordinates */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <label className="text-gray-300">Show Coordinates</label>
                <p className="text-xs text-gray-400">
                  Display a-h and 1-8 labels
                </p>
              </div>
              <div className="relative inline-block w-12 align-middle select-none">
                <input
                  type="checkbox"
                  id="showCoordinates"
                  className="sr-only"
                  checked={tempSettings.showCoordinates}
                  onChange={() => handleBooleanChange('showCoordinates')}
                />
                <label
                  htmlFor="showCoordinates"
                  className={`block overflow-hidden h-6 rounded-full bg-gray-700 cursor-pointer
                    ${tempSettings.showCoordinates ? 'bg-blue-600' : ''}`}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white transform transition-transform
                      ${
                        tempSettings.showCoordinates
                          ? 'translate-x-6'
                          : 'translate-x-0'
                      }`}
                  ></span>
                </label>
              </div>
            </div>

            {/* Flip Board */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <label className="text-gray-300">Flip Board</label>
                <p className="text-xs text-gray-400">
                  View from black's perspective
                </p>
              </div>
              <div className="relative inline-block w-12 align-middle select-none">
                <input
                  type="checkbox"
                  id="flipBoard"
                  className="sr-only"
                  checked={tempSettings.flipBoard}
                  onChange={() => handleBooleanChange('flipBoard')}
                />
                <label
                  htmlFor="flipBoard"
                  className={`block overflow-hidden h-6 rounded-full bg-gray-700 cursor-pointer
                    ${tempSettings.flipBoard ? 'bg-blue-600' : ''}`}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white transform transition-transform
                      ${
                        tempSettings.flipBoard
                          ? 'translate-x-6'
                          : 'translate-x-0'
                      }`}
                  ></span>
                </label>
              </div>
            </div>

            {/* Show Legal Moves */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <label className="text-gray-300">Show Legal Moves</label>
                <p className="text-xs text-gray-400">
                  Highlight possible moves
                </p>
              </div>
              <div className="relative inline-block w-12 align-middle select-none">
                <input
                  type="checkbox"
                  id="showLegalMoves"
                  className="sr-only"
                  checked={tempSettings.showLegalMoves}
                  onChange={() => handleBooleanChange('showLegalMoves')}
                />
                <label
                  htmlFor="showLegalMoves"
                  className={`block overflow-hidden h-6 rounded-full bg-gray-700 cursor-pointer
                    ${tempSettings.showLegalMoves ? 'bg-blue-600' : ''}`}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white transform transition-transform
                      ${
                        tempSettings.showLegalMoves
                          ? 'translate-x-6'
                          : 'translate-x-0'
                      }`}
                  ></span>
                </label>
              </div>
            </div>
          </div>

          {/* UI Settings Section */}
          <div>
            <h3 className="text-lg font-semibold mb-3 border-b border-gray-700 pb-2">
              UI Settings
            </h3>

            {/* Theme Selection */}
            <div className="mb-4">
              <label className="block text-gray-300 mb-1">UI Theme</label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {['light', 'dark', 'system'].map((theme) => (
                  <button
                    key={theme}
                    className={`p-2 rounded border
                      ${
                        tempSettings.theme === theme
                          ? 'border-blue-500 ring-2 ring-blue-500'
                          : 'border-gray-700'
                      }`}
                    onClick={() => handleThemeChange(theme)}
                  >
                    <div
                      className={`w-full h-8 rounded
                      ${theme === 'light' && 'bg-gray-100'}
                      ${theme === 'dark' && 'bg-gray-800'}
                      ${
                        theme === 'system' &&
                        'bg-gradient-to-r from-gray-100 to-gray-800'
                      }`}
                    ></div>
                    <div className="text-xs mt-1 capitalize text-center">
                      {theme}
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">
                "System" will follow your device's theme settings.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 p-4 flex justify-end space-x-3">
          <button
            onClick={handleCancel}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsDialog;
