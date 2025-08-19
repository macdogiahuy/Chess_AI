import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useSettings } from '../../contexts/SettingsContext';
import { useThemeContext } from '../../contexts/ThemeContext';

// Icons using Unicode symbols
const Icons = {
  X: () => <span>✕</span>,
  Save: () => <span>💾</span>,
  RotateCcw: () => <span>⟲</span>,
};

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings } = useSettings();
  const { theme, setTheme } = useThemeContext();
  const [localSettings, setLocalSettings] = useState(settings);
  const [localTheme, setLocalTheme] = useState(theme);

  const themes = [
    { id: 'light', name: 'Sáng', preview: 'bg-white border-gray-300' },
    { id: 'dark', name: 'Tối', preview: 'bg-gray-800 border-gray-600' },
    { id: 'wood', name: 'Gỗ', preview: 'bg-amber-800 border-amber-900' },
    {
      id: 'glass',
      name: 'Kính',
      preview: 'bg-blue-100 border-blue-300 bg-opacity-50',
    },
    { id: 'purple', name: 'Tím', preview: 'bg-purple-800 border-purple-900' },
  ];

  const timeControls = [
    { id: 'unlimited', name: 'Không giới hạn', time: '∞' },
    { id: '1min', name: '1 phút', time: '1:00' },
    { id: '3min', name: '3 phút', time: '3:00' },
    { id: '5min', name: '5 phút', time: '5:00' },
    { id: '10min', name: '10 phút', time: '10:00' },
    { id: '15min', name: '15 phút', time: '15:00' },
    { id: '30min', name: '30 phút', time: '30:00' },
  ];

  const handleSave = () => {
    updateSettings(localSettings);
    setTheme(localTheme as any);
    toast.success('Đã lưu cài đặt');
    onClose();
  };

  const handleReset = () => {
    setLocalSettings(settings);
    setLocalTheme(theme);
    toast.success('Đã đặt lại cài đặt');
  };

  const handleClose = () => {
    setLocalSettings(settings);
    setLocalTheme(theme);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Cài đặt
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <Icons.X />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Theme Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Giao diện
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {themes.map((themeOption) => (
                <button
                  key={themeOption.id}
                  onClick={() => setLocalTheme(themeOption.id)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    localTheme === themeOption.id
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                  }`}
                >
                  <div
                    className={`w-full h-8 rounded ${themeOption.preview} mb-2`}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {themeOption.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Time Control */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Thời gian chơi
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {timeControls.map((timeControl) => (
                <button
                  key={timeControl.id}
                  onClick={() =>
                    setLocalSettings({
                      ...localSettings,
                      timeControl: timeControl.id,
                    })
                  }
                  className={`p-3 rounded-lg border-2 transition-all ${
                    localSettings.timeControl === timeControl.id
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                  }`}
                >
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">
                    {timeControl.time}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {timeControl.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Board Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Bàn cờ
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Hiển thị tọa độ
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.showCoordinates}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        showCoordinates: e.target.checked,
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Hiển thị nước đi hợp lệ
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.showValidMoves}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        showValidMoves: e.target.checked,
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Hiển thị nước đi cuối
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.showLastMove}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        showLastMove: e.target.checked,
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Tự động phong cấp hậu
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.autoQueen}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        autoQueen: e.target.checked,
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Sound Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Âm thanh
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Bật âm thanh
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.enableSound}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        enableSound: e.target.checked,
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Âm thanh di chuyển
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.moveSound}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        moveSound: e.target.checked,
                      })
                    }
                    className="sr-only peer"
                    disabled={!localSettings.enableSound}
                  />
                  <div
                    className={`w-11 h-6 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 ${
                      localSettings.enableSound
                        ? 'bg-gray-200 peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700'
                        : 'bg-gray-100 cursor-not-allowed'
                    }`}
                  ></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Âm thanh báo chiếu
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.checkSound}
                    onChange={(e) =>
                      setLocalSettings({
                        ...localSettings,
                        checkSound: e.target.checked,
                      })
                    }
                    className="sr-only peer"
                    disabled={!localSettings.enableSound}
                  />
                  <div
                    className={`w-11 h-6 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 ${
                      localSettings.enableSound
                        ? 'bg-gray-200 peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700'
                        : 'bg-gray-100 cursor-not-allowed'
                    }`}
                  ></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleReset}
            className="flex items-center px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            <Icons.RotateCcw />
            <span className="ml-2">Đặt lại</span>
          </button>
          <div className="flex space-x-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Icons.Save />
              <span className="ml-2">Lưu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
