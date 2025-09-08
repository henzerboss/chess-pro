import { DarkTheme, DefaultTheme } from '@react-navigation/native';
import { Colors } from './Colors';

// Этот файл определяет, как именно наши цветовые палитры
// будут использоваться в компонентах навигации (например, цвет фона, текста и т.д.).

export const AppLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.light.background,
    card: Colors.light.card,
    text: Colors.light.text,
    primary: Colors.light.accent,
    border: Colors.light.border,
    notification: Colors.light.notification,
  },
};

export const AppDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.dark.background,
    card: Colors.dark.card,
    text: Colors.dark.text,
    primary: Colors.dark.accent,
    border: Colors.dark.border,
    notification: Colors.dark.notification,
  },
};
