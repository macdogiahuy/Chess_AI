import React from 'react';
import { useThemeContext } from '../../contexts/ThemeContext';

interface ThemeSwitcherProps {
  className?: string;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ className = '' }) => {
  const { theme, setTheme } = useThemeContext();

  const themes = [
    { id: 'light', label: 'Light', icon: '☀️' },
    { id: 'dark', label: 'Dark', icon: '🌙' },
    { id: 'wood', label: 'Wood', icon: '🌳' },
  ] as const;

  return (
    <div className={`flex items-center ${className}`}>
      <span className="mr-2 text-sm">Theme:</span>
      <div className="flex space-x-1 bg-gray-800 p-1 rounded-lg">
        {themes.map((themeOption) => (
          <button
            key={themeOption.id}
            onClick={() => setTheme(themeOption.id)}
            className={`p-2 rounded transition-colors ${
              theme === themeOption.id
                ? 'bg-blue-600 text-white'
                : 'bg-transparent text-gray-300 hover:bg-gray-700'
            }`}
            title={themeOption.label}
            aria-label={`Switch to ${themeOption.label} theme`}
          >
            <span className="text-lg">{themeOption.icon}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThemeSwitcher;
