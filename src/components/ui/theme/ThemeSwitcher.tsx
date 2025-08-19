import React from 'react';
import { useSettings } from '../../../contexts/SettingsContext';
import { useThemeContext } from '../../../contexts/ThemeContext';

interface ThemeSwitcherProps {
  className?: string;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ className = '' }) => {
  const { theme, setTheme } = useThemeContext();
  const { settings, updateSettings } = useSettings();

  const themeOptions = [
    { id: 'light', name: 'Light', icon: '☀️' },
    { id: 'dark', name: 'Dark', icon: '🌙' },
    { id: 'system', name: 'System', icon: '�' },
  ];

  return (
    <div className={`${className}`}>
      <h3 className="text-sm font-medium mb-2">Theme</h3>
      <div className="flex space-x-2">
        {themeOptions.map((option) => (
          <button
            key={option.id}
            className={`flex items-center justify-center p-2 rounded ${
              theme === option.id
                ? 'bg-purple-700 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
            } hover:bg-purple-600 hover:text-white transition-colors`}
            onClick={() => setTheme(option.id as any)}
            title={option.name}
          >
            <span className="text-lg">{option.icon}</span>
          </button>
        ))}
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-medium mb-2">Board Style</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            className={`p-2 rounded ${
              settings.boardTheme === 'classic'
                ? 'bg-purple-700 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
            } hover:bg-purple-600 hover:text-white transition-colors`}
            onClick={() => {
              updateSettings({ boardTheme: 'classic' });
            }}
          >
            Classic
          </button>
          <button
            className={`p-2 rounded ${
              settings.boardTheme === 'wooden'
                ? 'bg-purple-700 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
            } hover:bg-purple-600 hover:text-white transition-colors`}
            onClick={() => {
              updateSettings({ boardTheme: 'wooden' });
            }}
          >
            Wooden
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThemeSwitcher;
