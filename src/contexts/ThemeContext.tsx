import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  colorScheme: 'light' | 'dark';
  isThemeLoading: boolean; // Добавляем состояние загрузки
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState<Theme>('system');
  const [isThemeLoading, setIsThemeLoading] = useState(true);

  useEffect(() => {
    // Загружаем тему из хранилища при запуске приложения
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('user-theme');
        if (savedTheme) {
          setTheme(savedTheme as Theme);
        }
      } catch (e) {
        console.error("Не удалось загрузить тему.", e);
      } finally {
        setIsThemeLoading(false); // Загрузка завершена
      }
    };

    loadTheme();
  }, []);

  const colorScheme = theme === 'system' ? systemScheme ?? 'light' : theme;

  return (
    <ThemeContext.Provider value={{ theme, setTheme, colorScheme, isThemeLoading }}>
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
