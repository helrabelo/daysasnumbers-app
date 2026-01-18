import React, { createContext, useContext, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark';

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
}

const themes: Record<Theme, ThemeColors> = {
  light: {
    background: '#FFFFFF',
    filledSquare: '#1A1A1A',
    emptySquare: '#E5E5E5',
    text: '#1A1A1A',
    textSecondary: '#666666',
  },
  dark: {
    background: '#0A0A0A',
    filledSquare: '#FFFFFF',
    emptySquare: '#2A2A2A',
    text: '#FFFFFF',
    textSecondary: '#888888',
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, colors: themes[theme], toggleTheme }}>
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
