import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Theme } from '../types';

interface ThemeContextType {
  theme: Theme;
  setTheme: (newTheme: Theme) => void;
  availableThemes: { id: Theme; name: string; color: string; description: string }[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const AVAILABLE_THEMES: { id: Theme; name: string; color: string; description: string }[] = [
  { id: 'light', name: 'Clinical Light', color: '#0284c7', description: 'Crisp, high-contrast daylight slate' },
  { id: 'dark', name: 'Twilight Dark', color: '#38bdf8', description: 'Deep midnight contrast for reduced eye strain' },
  { id: 'ocean', name: 'Ocean Blue', color: '#0ea5e9', description: 'Calming marine clinical depth' },
  { id: 'emerald', name: 'Sage Emerald', color: '#10b981', description: 'Restorative medical health palette' }
];

export const ThemeProvider: React.FC<{ children: ReactNode; initialTheme?: Theme }> = ({
  children,
  initialTheme = 'light'
}) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('aegismed_active_theme') as Theme;
    return saved || initialTheme;
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem('aegismed_active_theme', newTheme);
    } catch {}
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark' || theme === 'ocean' || theme === 'emerald') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, availableThemes: AVAILABLE_THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
