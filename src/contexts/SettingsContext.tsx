import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

// Define theme options
export type ThemeOption = 'light' | 'dark' | 'system';

// Define board theme options
export type BoardThemeOption =
  | 'classic'
  | 'wooden'
  | 'blue'
  | 'green'
  | 'purple'
  | 'tournament';

// Define settings interface
interface Settings {
  theme: ThemeOption;
  boardTheme: BoardThemeOption;
  soundEnabled: boolean;
  showCoordinates: boolean;
  showMoveHighlight: boolean;
  showLegalMoves: boolean; // Show legal moves for selected piece
  animationsEnabled: boolean;
  flipBoard: boolean;
  dragEnabled: boolean;
  autoQueen: boolean; // Automatically promote to queen
  enableSound: boolean;
  moveSound: boolean;
  checkSound: boolean;
  showValidMoves: boolean;
  showLastMove: boolean;
  timeControl: string;
}

// Define context interface
interface SettingsContextProps {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  toggleCoordinates: () => void;
  toggleMoveHighlight: () => void;
  toggleAnimations: () => void;
  toggleBoardFlip: () => void;
  toggleDrag: () => void;
}

// Default settings
const defaultSettings: Settings = {
  theme: 'light',
  boardTheme: 'classic',
  soundEnabled: true,
  showCoordinates: true,
  showMoveHighlight: true,
  showLegalMoves: true,
  animationsEnabled: true,
  flipBoard: false,
  dragEnabled: true,
  autoQueen: true,
  enableSound: true,
  moveSound: true,
  checkSound: true,
  showValidMoves: true,
  showLastMove: true,
  timeControl: 'unlimited',
};

// Create context
const SettingsContext = createContext<SettingsContextProps | undefined>(
  undefined,
);

// Settings provider component
export const SettingsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  // Load settings from localStorage or use defaults
  const loadSettings = (): Settings => {
    const savedSettings = localStorage.getItem('chessAppSettings');
    return savedSettings ? JSON.parse(savedSettings) : defaultSettings;
  };

  const [settings, setSettings] = useState<Settings>(loadSettings);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('chessAppSettings', JSON.stringify(settings));

    // Apply theme class to document
    document.documentElement.classList.remove(
      'theme-light',
      'theme-dark',
      'theme-system',
    );
    document.documentElement.classList.add(`theme-${settings.theme}`);

    // Apply board theme class
    document.documentElement.classList.remove(
      'board-classic',
      'board-wooden',
      'board-blue',
      'board-green',
      'board-purple',
      'board-tournament',
    );
    document.documentElement.classList.add(`board-${settings.boardTheme}`);
  }, [settings]);

  // Update settings
  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Toggle theme (cycles through light, dark, system)
  const toggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme:
        prev.theme === 'light'
          ? 'dark'
          : prev.theme === 'dark'
          ? 'system'
          : 'light',
    }));
  };

  // Toggle sound
  const toggleSound = () => {
    setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  // Toggle coordinates
  const toggleCoordinates = () => {
    setSettings((prev) => ({
      ...prev,
      showCoordinates: !prev.showCoordinates,
    }));
  };

  // Toggle move highlight
  const toggleMoveHighlight = () => {
    setSettings((prev) => ({
      ...prev,
      showMoveHighlight: !prev.showMoveHighlight,
    }));
  };

  // Toggle animations
  const toggleAnimations = () => {
    setSettings((prev) => ({
      ...prev,
      animationsEnabled: !prev.animationsEnabled,
    }));
  };

  // Toggle board flip
  const toggleBoardFlip = () => {
    setSettings((prev) => ({ ...prev, flipBoard: !prev.flipBoard }));
  };

  // Toggle drag and drop
  const toggleDrag = () => {
    setSettings((prev) => ({ ...prev, dragEnabled: !prev.dragEnabled }));
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        toggleTheme,
        toggleSound,
        toggleCoordinates,
        toggleMoveHighlight,
        toggleAnimations,
        toggleBoardFlip,
        toggleDrag,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

// Custom hook for using settings
export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
