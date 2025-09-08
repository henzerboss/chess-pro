import { Colors } from 'src/constants/Colors';
import { useTheme } from 'src/contexts/ThemeContext';

// Этот хук будет возвращать объект с цветами в зависимости от текущей темы приложения.
export const useThemeColors = () => {
  // ИЗМЕНЕНО: Теперь мы используем наш собственный useTheme,
  // который знает о выборе пользователя (светлая/темная/системная),
  // а не системный useColorScheme.
  const { colorScheme } = useTheme();
  return Colors[colorScheme];
};
