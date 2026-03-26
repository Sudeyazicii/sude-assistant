import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

export type ThemeType = 'light' | 'dark';

interface ThemeColors {
  primary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
}

const LightTheme: ThemeColors = {
  primary: '#1A73E8',
  background: '#FFFFFF',
  surface: '#F8F9FA',
  text: '#202124',
  textSecondary: '#5F6368',
  border: '#E0E0E0',
  error: '#D93025',
};

const DarkTheme: ThemeColors = {
  primary: '#8AB4F8',
  background: '#121212',
  surface: '#1E1E1E',
  text: '#E8EAED',
  textSecondary: '#9AA0A6',
  border: '#333333',
  error: '#F28B82',
};

interface ThemeContextType {
  theme: ThemeType;
  colors: ThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState<ThemeType>(
    systemScheme === 'dark' ? 'dark' : 'light'
  );

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const colors = theme === 'light' ? LightTheme : DarkTheme;

  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
