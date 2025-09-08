import { Piece } from './Piece';
import { Player, Position } from './types';

export type CastlingSide = { K: boolean; Q: boolean };
export type CastlingRights = { player1: CastlingSide; player2: CastlingSide };

export class Board {
  public size = 8;
  public grid: (Piece | null)[][];

  public castling: CastlingRights = {
    player1: { K: true, Q: true },
    player2: { K: true, Q: true },
  };

  public enPassant: Position | null = null;

  constructor(size: number = 8) {
    this.size = size;
    this.grid = Array.from({ length: size }, () => Array<Piece | null>(size).fill(null));
  }

  public isWithinBounds(pos: Position): boolean {
    return pos.row >= 0 && pos.col >= 0 && pos.row < this.size && pos.col < this.size;
  }

  public getPieceAt(pos: Position): Piece | null {
    return this.grid[pos.row][pos.col];
  }

  public placePiece(piece: Piece, pos: Position): void {
    piece.position = { ...pos };
    this.grid[pos.row][pos.col] = piece;
  }

  public movePiece(from: Position, to: Position): void {
    const p = this.getPieceAt(from);
    if (!p) return;
    this.grid[to.row][to.col] = p;
    this.grid[from.row][from.col] = null;
    p.position = { ...to };
  }

  public removePiece(pos: Position): void {
    this.grid[pos.row][pos.col] = null;
  }

  public isSquareAttacked(target: Position, byPlayer: Player): boolean {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const p = this.getPieceAt({ row: r, col: c });
        if (!p || p.player !== byPlayer) continue;

        // атаки пешки считаем вручную
        if (p.type === 'pawn') {
          const dir = byPlayer === 'player1' ? -1 : 1;
          for (const dc of [-1, 1]) {
            if (r + dir === target.row && c + dc === target.col) return true;
          }
          continue;
        }

        // псевдолегальные ходы БЕЗ рокировки (король — только 1 клетка)
        const moves = p.getPossibleMoves(this);
        for (const m of moves) {
          if (m.to.row === target.row && m.to.col === target.col) return true;
        }
      }
    }
    return false;
  }

  public getAllPieces(player: Player): Piece[] {
    const pieces: Piece[] = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const p = this.getPieceAt({ row: r, col: c });
        if (p && p.player === player) {
          pieces.push(p);
        }
      }
    }
    return pieces;
  }
}
