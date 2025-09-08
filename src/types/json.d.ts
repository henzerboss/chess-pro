// Файл: src/types/json.d.ts

// Этот код объявляет TypeScript, что любой импорт, заканчивающийся на .json,
// является валидным модулем.
declare module '*.json' {
  const value: any;
  export default value;
}
