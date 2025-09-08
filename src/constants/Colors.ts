// Этот файл будет хранить все цветовые палитры для нашего приложения.

// Цвета для светлой темы
const light = {
  background: '#f0ddc5ff',
  textButtons: '#f0ddc5ff',
  text: '#312e2eff',
  faded: 'rgba(74, 74, 74, 0.65)',
  boardLight: '#EADDC6',
  boardDark: '#bb9e8c',
  piece1: '#F5F5DC', // ИЗМЕНЕНО: Бежевый цвет для "белых" шашек
  piece1Shadow: 'rgba(0, 0, 0, 0.2)',
  piece2: '#3D3D3D',
  piece2Shadow: 'rgba(0, 0, 0, 0.4)',
  accent: '#a5665aff',
  primary: '#a5665aff', // ДОБАВЛЕН ЦВЕТ
  highlight: 'rgba(89, 196, 50, 0.19)',
  border: '#fffaebff',
  card: '#fffaebff',
  notification: '#FF3B30',
};

// Цвета для темной темы
const dark = {
  background: '#1C1C1E',
  text: '#eed5b6',
  textButtons: '#eed5b6',
  faded: '#60564aff',
  boardLight: '#795548',
  boardDark: '#4E342E',
  piece1: '#C2B280', // ИЗМЕНЕНО: Темный бежевый для "белых" шашек
  piece1Shadow: 'rgba(0, 0, 0, 0.5)',
  piece2: '#2A2A2A',
  piece2Shadow: 'rgba(255, 255, 255, 0.2)',
  accent: '#824a3eff',
  primary: '#824a3eff', // ДОБАВЛЕН ЦВЕТ
  highlight: 'rgba(169, 199, 166, 0.5)',
  border: '#3A3A3C',
  card: '#2C2C2E',
  notification: '#FF453A',
};

export const Colors = { light, dark };

