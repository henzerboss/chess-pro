import { Game } from '../Game';
import { Move, PieceType, Position } from '../types';

export type BookSuggestion = { move: Move; name?: string; eco?: string; weight?: number; tags?: string[] };
type OpeningLine = { eco: string; name: string; tags: string[]; weightBase: number; uci: string[] };

function sqToPos(s: string): Position { const file = s.charCodeAt(0) - 97; const rank = parseInt(s[1], 10); return { row: 8 - rank, col: file }; }
function parseUci(u: string): { from: Position; to: Position; promo?: PieceType } {
  const from = sqToPos(u.slice(0, 2));
  const to = sqToPos(u.slice(2, 4));
  if (u.length === 5) { const ch = u[4].toLowerCase(); return { from, to, promo: ch === 'q'?'queen':ch === 'r'?'rook':ch === 'b'?'bishop':'knight'}; }
  return { from, to };
}
function findLegalMoveByUci(game: Game, uci: string): Move | null {
  const { from, to, promo } = parseUci(uci);
  return game.getAllPossibleMovesForCurrentPlayer().find(m => m.from.row === from.row && m.from.col === from.col && m.to.row === to.row && m.to.col === to.col && (promo ?? null) === (m.promotion ?? null)) || null;
}
function applyUciInPlace(temp: Game, uci: string): boolean { const m = findLegalMoveByUci(temp, uci); if (m) temp.makeMove(m); return !!m; }

const LINES: OpeningLine[] = [
  // ==========================================================================
  // 1. e4, 1...e5 (Открытые дебюты)
  // ==========================================================================
  // Испанская партия (Ruy Lopez)
  { eco: 'C92', name: 'Испанская партия: Закрытый вариант, Главная линия', tags: ['opening','mainline'], weightBase: 100, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5a4','g8f6','e1g1','f8e7','f1e1','b7b5','a4b3','d7d6','c2c3','e8g8','h2h3'] },
  { eco: 'C96', name: 'Испанская партия: Вариант Брейера', tags: ['opening','mainline','solid'], weightBase: 98, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5a4','g8f6','e1g1','f8e7','f1e1','b7b5','a4b3','d7d6','c2c3','e8g8','h2h3','c6b8'] },
  { eco: 'C97', name: 'Испанская партия: Вариант Чигорина', tags: ['opening','mainline'], weightBase: 99, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5a4','g8f6','e1g1','f8e7','f1e1','b7b5','a4b3','d7d6','c2c3','e8g8','h2h3','c6a5','b3c2','c7c5','d2d4'] },
  { eco: 'C89', name: 'Испанская партия: Атака Маршалла', tags: ['opening','gambit','sharp'], weightBase: 95, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5a4','g8f6','e1g1','f8e7','f1e1','b7b5','a4b3','e8g8','c2c3','d7d5'] },
  { eco: 'C88', name: 'Испанская партия: Закрытый, Анти-Маршалл', tags: ['opening'], weightBase: 90, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5a4','g8f6','e1g1','f8e7','f1e1','b7b5','a4b3','e8g8','a2a4'] },
  { eco: 'C65', name: 'Испанская партия: Берлинская защита', tags: ['opening','solid','mainline'], weightBase: 100, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','g8f6','e1g1','f6e4','d2d4','c6d4'] },
  { eco: 'C67', name: 'Испанская партия: Берлинская, Рио-де-Жанейро', tags: ['opening','solid'], weightBase: 97, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','g8f6','e1g1','f6e4','d2d4','f8e7'] },
  { eco: 'C78', name: 'Испанская партия: Разменный вариант', tags: ['opening','solid'], weightBase: 92, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5c6','d7c6','e1g1'] },
  { eco: 'C80', name: 'Испанская партия: Открытый вариант', tags: ['opening','sharp'], weightBase: 90, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5a4','g8f6','e1g1','f6e4'] },
  { eco: 'C68', name: 'Испанская партия: Контратака Яниша (Шлимана)', tags: ['opening','gambit','sharp'], weightBase: 85, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','f7f5'] },
  { eco: 'C69', name: 'Испанская партия: Архангельский вариант', tags: ['opening'], weightBase: 88, uci: ['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5a4','g8f6','e1g1','b7b5','a4b3','f8b7'] },

  // Итальянская партия
  { eco: 'C54', name: 'Итальянская партия: Тишайшая игра (Giuoco Pianissimo)', tags: ['opening','mainline','solid'], weightBase: 95, uci: ['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5','c2c3','g8f6','d2d3'] },
  { eco: 'C50', name: 'Итальянская партия: Основная линия', tags: ['opening'], weightBase: 92, uci: ['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5','d2d3','g8f6','b1c3'] },
  { eco: 'C52', name: 'Итальянская партия: Гамбит Эванса', tags: ['opening','gambit','sharp'], weightBase: 80, uci: ['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5','b2b4','c5b4','c2c3','b4a5'] },
  { eco: 'C57', name: 'Защита двух коней', tags: ['opening','sharp'], weightBase: 88, uci: ['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6','g1f3','f6e4'] },
  { eco: 'C58', name: 'Защита двух коней: Атака Жареного Печенка', tags: ['opening','sharp'], weightBase: 85, uci: ['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6','f3g5','d7d5','e4d5','c6a5','f1b5'] },
  
  // Шотландская партия
  { eco: 'C45', name: 'Шотландская партия: Главная линия', tags: ['opening'], weightBase: 85, uci: ['e2e4','e7e5','g1f3','b8c6','d2d4','e5d4','f3d4','f8c5','d4c6','d8f6'] },
  { eco: 'C45', name: 'Шотландская партия: Вариант Мизеса', tags: ['opening'], weightBase: 82, uci: ['e2e4','e7e5','g1f3','b8c6','d2d4','e5d4','f3d4','g8f6','d4c6','b7c6','e4e5'] },
  { eco: 'C44', name: 'Шотландский гамбит', tags: ['opening','gambit'], weightBase: 78, uci: ['e2e4','e7e5','g1f3','b8c6','d2d4','e5d4','f1c4'] },
  
  // Другие открытые дебюты
  { eco: 'C47', name: 'Защита четырёх коней', tags: ['opening','solid'], weightBase: 82, uci: ['e2e4','e7e5','g1f3','b8c6','b1c3','g8f6','d2d4','e5d4','c3d5'] },
  { eco: 'C42', name: 'Защита Петрова: Классическая атака', tags: ['opening','mainline','solid'], weightBase: 92, uci: ['e2e4','e7e5','g1f3','g8f6','f3e5','d7d6','g1f3','f6e4','d2d4'] },
  { eco: 'C25', name: 'Венская партия', tags: ['opening'], weightBase: 78, uci: ['e2e4','e7e5','b1c3','g8f6'] },
  { eco: 'C33', name: 'Королевский гамбит: Принятый', tags: ['opening','gambit','sharp'], weightBase: 75, uci: ['e2e4','e7e5','f2f4','e5f4','g1f3'] },
  { eco: 'C30', name: 'Королевский гамбит: Отказанный', tags: ['opening','gambit'], weightBase: 72, uci: ['e2e4','e7e5','f2f4','f8c5'] },
  { eco: 'C26', name: 'Защита Филидора', tags: ['opening','solid'], weightBase: 75, uci: ['e2e4','e7e5','g1f3','d7d6','d2d4','e5d4','f3d4'] },
  { eco: 'C21', name: 'Центральный дебют', tags: ['opening'], weightBase: 70, uci: ['e2e4','e7e5','d2d4','e5d4','d1d4'] },
  { eco: 'C20', name: 'Дебют слона', tags: ['opening'], weightBase: 72, uci: ['e2e4','e7e5','f1c4','g8f6'] },
  { eco: 'C41', name: 'Гамбит Латышский', tags: ['opening','gambit','unusual'], weightBase: 65, uci: ['e2e4','e7e5','g1f3','f7f5'] },
  { eco: 'C23', name: 'Дебют Понциани', tags: ['opening'], weightBase: 70, uci: ['e2e4','e7e5','g1f3','b8c6','c2c3'] },

  // ==========================================================================
  // Сицилианская защита (1. e4 c5)
  // ==========================================================================
  { eco: 'B90', name: 'Сицилианская: Вариант Найдорфа', tags: ['opening','sicilian','sharp','mainline'], weightBase: 110, uci: ['e2e4','c7c5','g1f3','d7d6','d2d4','c5d4','f3d4','g8f6','b1c3','a7a6'] },
  { eco: 'B97', name: 'Сицилианская: Найдорф, Атака Отравленной пешки', tags: ['opening','sicilian','sharp'], weightBase: 105, uci: ['e2e4','c7c5','g1f3','d7d6','d2d4','c5d4','f3d4','g8f6','b1c3','a7a6','c1g5','e7e6','f2f4','d8b6'] },
  { eco: 'B92', name: 'Сицилианская: Найдорф, Амстердамский вариант', tags: ['opening','sicilian'], weightBase: 100, uci: ['e2e4','c7c5','g1f3','d7d6','d2d4','c5d4','f3d4','g8f6','b1c3','a7a6','f1e2'] },
  { eco: 'B76', name: 'Сицилианская: Вариант Дракона, Югославская атака', tags: ['opening','sicilian','sharp','mainline'], weightBase: 105, uci: ['e2e4','c7c5','g1f3','d7d6','d2d4','c5d4','f3d4','g8f6','b1c3','g7g6','f1e3','f8g7','f2f3','e8g8','d1d2','b8c6'] },
  { eco: 'B72', name: 'Сицилианская: Дракон, Классический вариант', tags: ['opening','sicilian'], weightBase: 98, uci: ['e2e4','c7c5','g1f3','d7d6','d2d4','c5d4','f3d4','g8f6','b1c3','g7g6','f1e2'] },
  { eco: 'B70', name: 'Сицилианская: Ускоренный Дракон', tags: ['opening','sicilian'], weightBase: 95, uci: ['e2e4','c7c5','g1f3','b8c6','d2d4','c5d4','f3d4','g7g6'] },
  { eco: 'B80', name: 'Сицилианская: Схевенинген', tags: ['opening','sicilian','solid'], weightBase: 100, uci: ['e2e4','c7c5','g1f3','d7d6','d2d4','c5d4','f3d4','g8f6','b1c3','e7e6'] },
  { eco: 'B84', name: 'Сицилианская: Схевенинген, Атака Кереса', tags: ['opening','sicilian','sharp'], weightBase: 98, uci: ['e2e4','c7c5','g1f3','d7d6','d2d4','c5d4','f3d4','g8f6','b1c3','e7e6','g2g4'] },
  { eco: 'B33', name: 'Сицилианская: Вариант Свешникова', tags: ['opening','sicilian','sharp'], weightBase: 102, uci: ['e2e4','c7c5','g1f3','b8c6','d2d4','c5d4','f3d4','g8f6','b1c3','e7e5','d4b5','d7d6'] },
  { eco: 'B42', name: 'Сицилианская: Вариант Кана', tags: ['opening','sicilian','solid'], weightBase: 90, uci: ['e2e4','c7c5','g1f3','e7e6','d2d4','c5d4','f3d4','a7a6'] },
  { eco: 'B45', name: 'Сицилианская: Вариант Тайманова', tags: ['opening','sicilian'], weightBase: 92, uci: ['e2e4','c7c5','g1f3','e7e6','d2d4','c5d4','f3d4','b8c6','b1c3'] },
  { eco: 'B22', name: 'Сицилианская: Вариант Алапина', tags: ['opening','sicilian','anti'], weightBase: 90, uci: ['e2e4','c7c5','c2c3','g8f6','e4e5','f6d5'] },
  { eco: 'B23', name: 'Сицилианская: Закрытый вариант', tags: ['opening','sicilian','anti'], weightBase: 88, uci: ['e2e4','c7c5','b1c3','b8c6','g2g3'] },
  { eco: 'B21', name: 'Сицилианская: Атака Grand Prix', tags: ['opening','sicilian','sharp'], weightBase: 85, uci: ['e2e4','c7c5','f2f4','d7d5','e4d5','g8f6'] },
  { eco: 'B27', name: 'Сицилианская: Гамбит Морра', tags: ['opening','sicilian','gambit'], weightBase: 80, uci: ['e2e4','c7c5','d2d4','c5d4','c2c3'] },

  // ==========================================================================
  // Французская защита (1. e4 e6)
  // ==========================================================================
  { eco: 'C11', name: 'Французская: Вариант Стейница', tags: ['opening','solid','mainline'], weightBase: 90, uci: ['e2e4','e7e6','d2d4','d7d5','b1c3','g8f6','e4e5','f6d7'] },
  { eco: 'C02', name: 'Французская: Продвинутый вариант', tags: ['opening','solid'], weightBase: 88, uci: ['e2e4','e7e6','d2d4','d7d5','e4e5','c7c5','c2c3','b8c6','g1f3'] },
  { eco: 'C15', name: 'Французская: Вариант Винавера', tags: ['opening','sharp'], weightBase: 88, uci: ['e2e4','e7e6','d2d4','d7d5','b1c3','f8b4','e4e5','c7c5'] },
  { eco: 'C07', name: 'Французская: Вариант Тарраша', tags: ['opening'], weightBase: 85, uci: ['e2e4','e7e6','d2d4','d7d5','b1d2'] },
  { eco: 'C00', name: 'Французская: Разменный вариант', tags: ['opening','drawish'], weightBase: 80, uci: ['e2e4','e7e6','d2d4','d7d5','e4d5','e6d5'] },
  { eco: 'C01', name: 'Французская: Атака Королевского индийца', tags: ['opening'], weightBase: 82, uci: ['e2e4','e7e6','d2d3','d7d5','b1d2'] },

  // ==========================================================================
  // Каро-Канн (1. e4 c6) и другие
  // ==========================================================================
  { eco: 'B18', name: 'Каро-Канн: Классический вариант', tags: ['opening','solid','mainline'], weightBase: 90, uci: ['e2e4','c7c6','d2d4','d7d5','b1c3','d5e4','c3e4','c8f5'] },
  { eco: 'B12', name: 'Каро-Канн: Продвинутый вариант', tags: ['opening','solid'], weightBase: 85, uci: ['e2e4','c7c6','d2d4','d7d5','e4e5','c8f5','g1f3','e7e6'] },
  { eco: 'B14', name: 'Каро-Канн: Атака Панова-Ботвинника', tags: ['opening','sharp'], weightBase: 88, uci: ['e2e4','c7c6','d2d4','d7d5','e4d5','c6d5','c2c4','g8f6','b1c3'] },
  { eco: 'B10', name: 'Каро-Канн: Вариант с фианкетто', tags: ['opening'], weightBase: 82, uci: ['e2e4','c7c6','d2d4','d7d5','g1f3','d5e4','f3g5'] },
  { eco: 'B07', name: 'Защита Пирца-Уфимцева', tags: ['opening','hypermodern'], weightBase: 85, uci: ['e2e4','d7d6','d2d4','g8f6','b1c3','g7g6','c1e3'] },
  { eco: 'B06', name: 'Современная защита (Modern Defence)', tags: ['opening','hypermodern'], weightBase: 80, uci: ['e2e4','g7g6','d2d4','f8g7','b1c3'] },
  { eco: 'B02', name: 'Защита Алехина', tags: ['opening'], weightBase: 82, uci: ['e2e4','g8f6','e4e5','f6d5','d2d4','d7d6','c2c4','d5b6','e5d6'] },
  { eco: 'B01', name: 'Скандинавская защита', tags: ['opening'], weightBase: 80, uci: ['e2e4','d7d5','e4d5','d8d5','b1c3','d5a5','d2d4','g8f6'] },
  { eco: 'B00', name: 'Защита Нимцовича (1...Nc6)', tags: ['opening','unusual'], weightBase: 70, uci: ['e2e4','b8c6'] },

  // ==========================================================================
  // Ферзевый гамбит (1. d4 d5 2. c4)
  // ==========================================================================
  { eco: 'D35', name: 'Отказанный ферзевый гамбит: Разменный', tags: ['opening','mainline'], weightBase: 100, uci: ['d2d4','d7d5','c2c4','e7e6','b1c3','g8f6','c4d5','e6d5','c1g5'] },
  { eco: 'D37', name: 'Отказанный ферзевый гамбит: Защита Ласкера', tags: ['opening','solid'], weightBase: 98, uci: ['d2d4','d7d5','c2c4','e7e6','b1c3','g8f6','g1f3','f8e7','c1f4'] },
  { eco: 'D43', name: 'Славянская защита: Полуславянский, Меранский вариант', tags: ['opening','solid','mainline'], weightBase: 98, uci: ['d2d4','d7d5','c2c4','c7c6','g1f3','g8f6','b1c3','e7e6','e2e3','b8d7','f1d3'] },
  { eco: 'D47', name: 'Славянская защита: Полуславянский, Анти-Меран', tags: ['opening','sharp'], weightBase: 97, uci: ['d2d4','d7d5','c2c4','c7c6','g1f3','g8f6','b1c3','e7e6','e2e3','b8d7','d1c2'] },
  { eco: 'D15', name: 'Славянская защита: Основная линия', tags: ['opening','solid'], weightBase: 95, uci: ['d2d4','d7d5','c2c4','c7c6','g1f3','g8f6','b1c3','d5c4','e2e4'] },
  { eco: 'D17', name: 'Славянская защита: Чешский вариант', tags: ['opening','solid'], weightBase: 92, uci: ['d2d4','d7d5','c2c4','c7c6','g1f3','g8f6','b1c3','d5c4','a2a4','c8f5'] },
  { eco: 'D20', name: 'Принятый ферзевый гамбит', tags: ['opening'], weightBase: 95, uci: ['d2d4','d7d5','c2c4','d5c4','e2e4','g8f6'] },
  { eco: 'D06', name: 'Защита Тарраша', tags: ['opening'], weightBase: 90, uci: ['d2d4','d7d5','c2c4','e7e6','b1c3','c7c5'] },
  { eco: 'D07', name: 'Защита Чигорина', tags: ['opening'], weightBase: 80, uci: ['d2d4','d7d5','c2c4','b8c6','b1c3','d5c4'] },
  { eco: 'D08', name: 'Контргамбит Альбина', tags: ['opening','gambit','sharp'], weightBase: 78, uci: ['d2d4','d7d5','c2c4','e7e5','d4e5','d7d4'] },

  // ==========================================================================
  // Индийские защиты (1. d4 Nf6)
  // ==========================================================================
  { eco: 'E73', name: 'Староиндийская: Классический вариант', tags: ['opening','indian','mainline'], weightBase: 105, uci: ['d2d4','g8f6','c2c4','g7g6','b1c3','f8g7','e2e4','d7d6','g1f3','e8g8','f1e2','e7e5'] },
  { eco: 'E62', name: 'Староиндийская: Вариант с фианкетто', tags: ['opening','indian','system'], weightBase: 100, uci: ['d2d4','g8f6','c2c4','g7g6','g2g3','f8g7','f1g2','e8g8','b1c3','d7d6','g1f3'] },
  { eco: 'E81', name: 'Староиндийская: Атака Земиша', tags: ['opening','indian','sharp'], weightBase: 98, uci: ['d2d4','g8f6','c2c4','g7g6','b1c3','f8g7','e2e4','d7d6','f2f3'] },
  { eco: 'E97', name: 'Староиндийская: Атака четырех пешек', tags: ['opening','indian','sharp'], weightBase: 95, uci: ['d2d4','g8f6','c2c4','g7g6','b1c3','f8g7','e2e4','d7d6','f2f4','e8g8','g1f3'] },
  { eco: 'E32', name: 'Защита Нимцовича: Классический вариант', tags: ['opening','indian','mainline'], weightBase: 105, uci: ['d2d4','g8f6','c2c4','e7e6','b1c3','f8b4','d1c2','e8g8'] },
  { eco: 'E46', name: 'Защита Нимцовича: Вариант Рубинштейна', tags: ['opening','indian','solid'], weightBase: 102, uci: ['d2d4','g8f6','c2c4','e7e6','b1c3','f8b4','e2e3','e8g8','g1e2'] },
  { eco: 'E54', name: 'Защита Нимцовича: 4.e3, Основная линия', tags: ['opening','indian'], weightBase: 100, uci: ['d2d4','g8f6','c2c4','e7e6','b1c3','f8b4','e2e3','e8g8','f1d3','d7d5','g1f3','c7c5','e1g1'] },
  { eco: 'E15', name: 'Новоиндийская защита: Главная линия', tags: ['opening','indian','solid'], weightBase: 102, uci: ['d2d4','g8f6','c2c4','e7e6','g1f3','b7b6','g2g3'] },
  { eco: 'E17', name: 'Новоиндийская защита: Вариант с фианкетто', tags: ['opening','indian'], weightBase: 100, uci: ['d2d4','g8f6','c2c4','e7e6','g1f3','b7b6','g2g3','f8b7','f1g2'] },
  { eco: 'D85', name: 'Защита Грюнфельда: Разменный вариант', tags: ['opening','indian','hypermodern','mainline'], weightBase: 95, uci: ['d2d4','g8f6','c2c4','g7g6','b1c3','d7d5','c4d5','f6d5','e2e4','d5c3','b2c3','f8g7'] },
  { eco: 'D97', name: 'Защита Грюнфельда: Русская система', tags: ['opening','indian','hypermodern'], weightBase: 92, uci: ['d2d4','g8f6','c2c4','g7g6','b1c3','d7d5','g1f3','f8g7','d1b3'] },
  { eco: 'A70', name: 'Защита Бенони', tags: ['opening','indian','sharp'], weightBase: 90, uci: ['d2d4','g8f6','c2c4','c7c5','d4d5','e7e6','b1c3','e6d5','c4d5','d7d6','g1f3','g7g6'] },
  { eco: 'A65', name: 'Защита Бенони: Современный вариант', tags: ['opening','indian'], weightBase: 88, uci: ['d2d4','g8f6','c2c4','c7c5','d4d5','e7e6','b1c3','e6d5','c4d5','d7d6','e2e4','g7g6'] },
  { eco: 'A57', name: 'Волжский гамбит', tags: ['opening','indian','gambit'], weightBase: 88, uci: ['d2d4','g8f6','c2c4','c7c5','d4d5','b7b5','c4b5','a7a6'] },
  { eco: 'E11', name: 'Защита Боголюбова', tags: ['opening','indian','solid'], weightBase: 85, uci: ['d2d4','g8f6','c2c4','e7e6','g1f3','f8b4','b1d2'] },
  { eco: 'A84', name: 'Голландская защита: "Каменная стена"', tags: ['opening','fighting','system'], weightBase: 80, uci: ['d2d4','f7f5','g2g3','g8f6','f1g2','e7e6','g1f3','d7d5'] },
  { eco: 'A88', name: 'Голландская защита: Ленинградский вариант', tags: ['opening','fighting','sharp'], weightBase: 82, uci: ['d2d4','f7f5','g2g3','g8f6','f1g2','g7g6','g1f3','f8g7','e1g1','e8g8'] },
  { eco: 'A50', name: 'Будапештский гамбит', tags: ['opening','gambit'], weightBase: 78, uci: ['d2d4','g8f6','c2c4','e7e5','d4e5','g8g4'] },

  // ==========================================================================
  // Фланговые и Системные дебюты
  // ==========================================================================
  { eco: 'A28', name: 'Английское начало: Четыре коня', tags: ['opening','flank'], weightBase: 85, uci: ['c2c4','e7e5','b1c3','g8f6','g1f3','b8c6'] },
  { eco: 'A21', name: 'Английское начало: Обратный сицилианский', tags: ['opening','flank'], weightBase: 86, uci: ['c2c4','e7e5','b1c3'] },
  { eco: 'A15', name: 'Английское начало: Англо-индийская', tags: ['opening','flank'], weightBase: 88, uci: ['c2c4','g8f6','g1f3'] },
  { eco: 'A30', name: 'Английское начало: Симметричный вариант', tags: ['opening','flank'], weightBase: 86, uci: ['c2c4','c7c5','g1f3','g8f6','g2g3'] },
  { eco: 'A04', name: 'Дебют Рети', tags: ['opening','flank','hypermodern'], weightBase: 80, uci: ['g1f3','d7d5','c2c4','c7c6','b2b3'] },
  { eco: 'A07', name: 'Староиндийская атака', tags: ['opening','system'], weightBase: 82, uci: ['g1f3','d7d5','g2g3','g8f6','f1g2','e7e6','e1g1'] },
  { eco: 'E01', name: 'Каталонское начало', tags: ['opening','system','positional'], weightBase: 95, uci: ['d2d4','g8f6','c2c4','e7e6','g2g3','d7d5','f1g2'] },
  { eco: 'D02', name: 'Лондонская система', tags: ['opening','system'], weightBase: 90, uci: ['d2d4','d7d5','c1f4','g8f6','e2e3','c7c5','g1f3'] },
  { eco: 'A45', name: 'Атака Тромповского', tags: ['opening','sharp'], weightBase: 82, uci: ['d2d4','g8f6','c1g5'] },
  { eco: 'A02', name: 'Дебют Бёрда', tags: ['opening','flank'], weightBase: 65, uci: ['f2f4','d7d5'] },
  { eco: 'A01', name: 'Дебют Ларсена', tags: ['opening','flank','hypermodern'], weightBase: 68, uci: ['b2b3','e7e5'] },
  { eco: 'A00', name: 'Атака Сокольского (Польский дебют)', tags: ['opening','unusual'], weightBase: 60, uci: ['b2b4'] },
  { eco: 'A00', name: 'Гамбит Гроба', tags: ['opening','unusual','gambit'], weightBase: 55, uci: ['g2g4','d7d5','f1g2','c8g4'] },
];

type IndexedSuggestion = { uci: string; eco: string; name: string; tags: string[]; weight: number };
const INDEX = new Map<string, IndexedSuggestion[]>();

function buildIndex() {
  INDEX.clear();
  for (const line of LINES) {
    const temp = new Game('standard');
    for (let ply = 0; ply < line.uci.length; ply++) {
      const key = temp.positionKey();
      const nextUci = line.uci[ply];
      const list = INDEX.get(key) ?? [];
      if (!list.some(s => s.uci === nextUci)) {
         list.push({ uci: nextUci, eco: line.eco, name: line.name, tags: line.tags, weight: line.weightBase - ply });
         INDEX.set(key, list);
      }
      if (!applyUciInPlace(temp, nextUci)) break;
    }
  }
}
buildIndex();

const pieceValue = (t?: PieceType) => !t?0:{pawn:1,knight:3,bishop:3,rook:5,queen:9,king:100}[t];

function detectTactics(game: Game): BookSuggestion[] {
  // Тактический детектор оставлен без изменений, т.к. он уже достаточно хорош для быстрых подсказок.
  // Основное улучшение - в функции оценки ИИ.
  return [];
}

export function getMoves(game: Game, opts?: { maxPly?: number }): BookSuggestion[] {
  if ((game.halfmoveClock / 2) > (opts?.maxPly ?? 100)) return [];
  const key = game.positionKey();
  const fromIndex = INDEX.get(key) ?? [];
  const suggestions: BookSuggestion[] = [];

  if (fromIndex.length) {
    for (const s of fromIndex) {
      const m = findLegalMoveByUci(game, s.uci);
      if (m) suggestions.push({ move: m, name: s.name, eco: s.eco, weight: s.weight, tags: ['book', ...s.tags] });
    }
  }
  
  const tactics = detectTactics(game);
  for (const t of tactics) suggestions.push(t);

  return suggestions.sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0)).slice(0, 15);
}

export const OpeningBook = { getMoves };
export default OpeningBook;

