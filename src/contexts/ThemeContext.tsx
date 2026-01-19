import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark';
type ThemePreference = 'light' | 'dark' | 'system';

interface ThemeColors {
  background: string;
  filledSquare: string;
  emptySquare: string;
  text: string;
  textSecondary: string;
}

interface ThemeContextType {
  theme: Theme;
  colors: ThemeColors;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

// Visualize Value inspired: high contrast, stark, minimal
const themes: Record<Theme, ThemeColors> = {
  light: {
    background: '#FFFFFF',
    filledSquare: '#000000',
    emptySquare: '#E8E8E8',
    text: '#000000',
    textSecondary: '#666666',
  },
  dark: {
    background: '#000000',
    filledSquare: '#FFFFFF',
    emptySquare: '#1A1A1A',
    text: '#FFFFFF',
    textSecondary: '#666666',
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({
  children,
  initialTheme = 'dark',
}: {
  children: ReactNode;
  initialTheme?: Theme;
}) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, colors: themes[theme], toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
