import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

// Available theme options
export type Theme = 'light' | 'dark' | 'wood';

// Theme context type
interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

// Create the context with a default value
export const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  setTheme: () => {}, // Default empty function
});

// Theme provider component
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  // Initialize theme from localStorage or use 'light' as default
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('chessTheme');
    return (savedTheme as Theme) || 'light';
  });

  // Update localStorage when theme changes
  useEffect(() => {
    localStorage.setItem('chessTheme', theme);

    // Apply theme-specific classes to the document body
    document.body.classList.remove('theme-light', 'theme-dark', 'theme-wood');
    document.body.classList.add(`theme-${theme}`);

    // Update meta theme-color for mobile browsers
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute(
        'content',
        theme === 'dark' ? '#1a202c' : theme === 'wood' ? '#8b5a2b' : '#f8fafc',
      );
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook for using the theme context
export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};
