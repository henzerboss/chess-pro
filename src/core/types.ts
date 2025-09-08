// Кто ходит
export type Player = 'player1' | 'player2';

// Координата на доске
export interface Position {
  row: number;
  col: number;
}

// Тип фигуры
export type PieceType = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';

// Добавь/замени интерфейс Move на этот
export interface Move {
  from: Position;
  to: Position;
  capturedPieces?: Position[];
  promotion?: PieceType;             // для превращения пешки
  castle?: 'K' | 'Q' | 'k' | 'q';    // короткая/длинная для белых/чёрных
  enPassant?: boolean;               // пометка хода "на проходе" (опционально)
}

