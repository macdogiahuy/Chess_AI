import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

// Define theme options
export type ThemeMode = 'light' | 'dark' | 'wood';

// Theme context interface
interface ThemeContextProps {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

// Create the theme context
export const ThemeContext = createContext<ThemeContextProps | undefined>(
  undefined,
);

// Theme provider props
interface ThemeProviderProps {
  children: ReactNode;
}

// Theme provider component
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Load saved theme from localStorage or use default
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const savedTheme = localStorage.getItem('chessAppTheme');
    return (savedTheme as ThemeMode) || 'light';
  });

  // Toggle between themes
  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const nextTheme =
        prevTheme === 'light'
          ? 'dark'
          : prevTheme === 'dark'
          ? 'wood'
          : 'light';
      return nextTheme;
    });
  };

  // Update data-theme attribute on document and save to localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('chessAppTheme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use the theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
