// src/core/chessSymbols.ts
import { Player } from './types';

export type ChessGlyph =
  | 'K' | 'Q' | 'R' | 'B' | 'N' | 'P'   // white
  | 'k' | 'q' | 'r' | 'b' | 'n' | 'p';  // black

export const UNICODE: Record<ChessGlyph, string> = {
  // белые
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  // чёрные
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

export function glyphFor(type: 'king'|'queen'|'rook'|'bishop'|'knight'|'pawn', player: Player): string {
  const g: Record<typeof type, ChessGlyph> = {
    king:   player === 'player1' ? 'K' : 'k',
    queen:  player === 'player1' ? 'Q' : 'q',
    rook:   player === 'player1' ? 'R' : 'r',
    bishop: player === 'player1' ? 'B' : 'b',
    knight: player === 'player1' ? 'N' : 'n',
    pawn:   player === 'player1' ? 'P' : 'p',
  };
  return UNICODE[g[type]];
}
