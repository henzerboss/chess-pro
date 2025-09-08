// src/core/Piece.ts
import { Board } from './Board';
import { Move, PieceType, Player } from './types';

let _nextId = 1;

export class Piece {
  public readonly id: number;
  public player: Player;
  public position: { row: number; col: number };
  public type: PieceType;
  public isKing: boolean;

  constructor(player: Player, position: { row: number; col: number }, type: PieceType) {
    this.id = _nextId++;
    this.player = player;
    this.position = { ...position };
    this.type = type;
    this.isKing = type === 'king';
  }

  public moveTo(position: { row: number; col: number }) {
    this.position = { ...position };
  }

  public getPossibleMoves(board: Board): Move[] {
    switch (this.type) {
      case 'pawn':   return pawnMoves(this, board);
      case 'knight': return knightMoves(this, board);
      case 'bishop': return sliderMoves(this, board, [[-1,-1],[-1,1],[1,-1],[1,1]]);
      case 'rook':   return sliderMoves(this, board, [[-1,0],[1,0],[0,-1],[0,1]]);
      case 'queen':  return sliderMoves(this, board, [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);
      case 'king':   return kingOneStep(this, board);
    }
  }
}

/* --- генераторы ходов --- */

function pawnMoves(p: Piece, board: Board): Move[] {
  const res: Move[] = [];
  const dir = p.player === 'player1' ? -1 : 1;
  const startRow = p.player === 'player1' ? 6 : 1;
  const promoRow = p.player === 'player1' ? 0 : 7;

  const one = { row: p.position.row + dir, col: p.position.col };
  if (board.isWithinBounds(one) && !board.getPieceAt(one)) {
    res.push(maybePromo({ from: p.position, to: one }, one.row === promoRow));
    const two = { row: p.position.row + 2 * dir, col: p.position.col };
    if (p.position.row === startRow && !board.getPieceAt(two)) {
      res.push({ from: p.position, to: two });
    }
  }
  for (const dc of [-1, 1]) {
    const cap = { row: p.position.row + dir, col: p.position.col + dc };
    if (!board.isWithinBounds(cap)) continue;
    const t = board.getPieceAt(cap);
    if (t && t.player !== p.player) {
      res.push(maybePromo({ from: p.position, to: cap, capturedPieces: [cap] }, cap.row === promoRow));
    }
    if (board.enPassant && cap.row === board.enPassant.row && cap.col === board.enPassant.col) {
      const captured = { row: p.position.row, col: p.position.col + dc };
      res.push(maybePromo({ from: p.position, to: cap, capturedPieces: [captured], enPassant: true }, cap.row === promoRow));
    }
  }
  return res;
}
function maybePromo(m: Move, doIt: boolean): Move { return doIt ? { ...m, promotion: 'queen' } : m; }

function knightMoves(p: Piece, board: Board): Move[] {
  const res: Move[] = [];
  const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for (const [dr, dc] of jumps) {
    const to = { row: p.position.row + dr, col: p.position.col + dc };
    if (!board.isWithinBounds(to)) continue;
    const t = board.getPieceAt(to);
    if (!t || t.player !== p.player) res.push({ from: p.position, to, capturedPieces: t && t.player !== p.player ? [to] : undefined });
  }
  return res;
}
function sliderMoves(p: Piece, board: Board, dirs: number[][]): Move[] {
  const res: Move[] = [];
  for (const [dr, dc] of dirs) {
    let r = p.position.row + dr, c = p.position.col + dc;
    while (board.isWithinBounds({row:r,col:c})) {
      const to = { row: r, col: c };
      const t = board.getPieceAt(to);
      if (!t) res.push({ from: p.position, to });
      else { if (t.player !== p.player) res.push({ from: p.position, to, capturedPieces: [to] }); break; }
      r += dr; c += dc;
    }
  }
  return res;
}
function kingOneStep(p: Piece, board: Board): Move[] {
  const res: Move[] = [];
  for (let dr=-1; dr<=1; dr++) for (let dc=-1; dc<=1; dc++) {
    if (dr===0 && dc===0) continue;
    const to = { row: p.position.row + dr, col: p.position.col + dc };
    if (!board.isWithinBounds(to)) continue;
    const t = board.getPieceAt(to);
    if (!t || t.player !== p.player) res.push({ from: p.position, to, capturedPieces: t && t.player !== p.player ? [to] : undefined });
  }
  return res;
}
