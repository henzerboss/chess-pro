// src/core/Game.ts
import { Board, CastlingRights } from "./Board";
import { Piece } from "./Piece";
import { Move, PieceType, Player, Position } from "./types";

// Определяем тип для состояния, которое используется для отмены хода
type UndoState = {
  moved: Piece;
  from: Position;
  to: Position;
  captured: { pos: Position; piece: Piece }[];
  prevEnPassant: Position | null;
  prevCastling: CastlingRights;
  promotion: PieceType | null;
  castle: "K" | "Q" | "k" | "q" | null;
  prevHalfmoveClock: number;
  prevFullmoveNumber: number;
};

export class Game {
  public board: Board;
  public currentPlayer: Player;
  public fullmoveNumber: number = 1; /** полходов с момента последнего хода пешкой или взятия (для правила 50 ходов) */
  public variant: string;
  public halfmoveClock: number = 0; /** счётчик повторений позиции (ключ включает доску, право хода, рокировку, en passant) */
  public repetition: Record<string, number> =
    {}; /** кэш позиций королей, чтобы ускорить проверку шаха */

  public kingPos: Record<Player, Position | null> = {
    player1: null,
    player2: null,
  };

  constructor(variant: string = "standard") {
    this.variant = variant; // 👈 сохраняем выбранный режим
    this.board = new Board(8);
    this.currentPlayer = "player1";
    this.setupInitial();

    const key = this.positionKey();
    this.repetition[key] = (this.repetition[key] ?? 0) + 1;
  }

  private setupInitial() {
    const back: PieceType[] = [
      "rook",
      "knight",
      "bishop",
      "queen",
      "king",
      "bishop",
      "knight",
      "rook",
    ];
    for (let c = 0; c < 8; c++) {
      this.board.placePiece(new Piece("player2", { row: 1, col: c }, "pawn"), {
        row: 1,
        col: c,
      });
      this.board.placePiece(new Piece("player2", { row: 0, col: c }, back[c]), {
        row: 0,
        col: c,
      });
      this.board.placePiece(new Piece("player1", { row: 6, col: c }, "pawn"), {
        row: 6,
        col: c,
      });
      this.board.placePiece(new Piece("player1", { row: 7, col: c }, back[c]), {
        row: 7,
        col: c,
      });
    }
    this.kingPos.player1 = { row: 7, col: 4 };
    this.kingPos.player2 = { row: 0, col: 4 };
  }

  public getAllPossibleMovesForCurrentPlayer(): Move[] {
    const pseudo: Move[] = [];
    const size = 8;
    if (!this.board) return [];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = this.board.getPieceAt({ row: r, col: c });
        if (p && p.player === this.currentPlayer) {
          pseudo.push(...p.getPossibleMoves(this.board));
        }
      }
    }
    pseudo.push(...this.generateCastlingMoves());
    return pseudo.filter((m) => this.isLegalMove(m));
  }
  public generateTacticalMovesForCurrentPlayer(opts?: {
    includeChecks?: boolean;
    legalOnly?: boolean;
  }): Move[] {
    const includeChecks = !!opts?.includeChecks;
    const legalOnly = opts?.legalOnly !== false;
    const out: Move[] = [];
    const size = 8;
    if (!this.board) return out;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const p = this.board.getPieceAt({ row: r, col: c });
        if (!p || p.player !== this.currentPlayer) continue;

        const pseudo = p.getPossibleMoves(this.board);
        for (const m of pseudo) {
          const isCapture = !!m.capturedPieces?.length;
          const isPromo = !!m.promotion;

          let isChecking = false;
          if (includeChecks && !isCapture && !isPromo) {
            isChecking = this.wouldGiveCheck(m);
          }

          if (isCapture || isPromo || isChecking) {
            if (!legalOnly || this.isLegalMove(m)) out.push(m);
          }
        }
      }
    }
    return out;
  }
  private wouldGiveCheck(m: Move): boolean {
    const st = this.applyMove(m);
    const defender: Player =
      st.moved.player === "player1" ? "player2" : "player1";
    const kingPos = this.kingPos[defender];
    const gives = kingPos
      ? this.board.isSquareAttacked(kingPos, st.moved.player)
      : false;
    this.undoMove(st);
    return gives;
  }

  public makeMove(move: Move): { turnOver: boolean } {
    const movedBy = this.currentPlayer;
    const state = this.applyMove(move);

    const wasPawnMove = state.moved.type === "pawn";
    const hadCapture = state.captured.length > 0;
    this.halfmoveClock = wasPawnMove || hadCapture ? 0 : this.halfmoveClock + 1;

    if (movedBy === "player2") {
      this.fullmoveNumber++;
    }

    this.currentPlayer =
      this.currentPlayer === "player1" ? "player2" : "player1";

    const key = this.positionKey();
    this.repetition[key] = (this.repetition[key] ?? 0) + 1;

    return { turnOver: true };
  }

  public checkGameOver(): "player1" | "player2" | "draw" | null {
    if (this.halfmoveClock >= 100) return "draw";
    if ((this.repetition[this.positionKey()] ?? 0) >= 3) return "draw";
    if (this.isInsufficientMaterial()) return "draw";

    const legal = this.getAllPossibleMovesForCurrentPlayer();
    if (legal.length > 0) return null;
    const inCheck = this.isKingInCheck(this.currentPlayer);
    return inCheck
      ? this.currentPlayer === "player1"
        ? "player2"
        : "player1"
      : "draw";
  }

  public getScore(): { player1: number; player2: number } {
    let p1 = 0,
      p2 = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board.getPieceAt({ row: r, col: c });
        if (!p) continue;
        if (p.player === "player1") {
          p1++;
        } else {
          p2++;
        }
      }
    }
    return { player1: p1, player2: p2 };
  }

  private isLegalMove(m: Move): boolean {
    const moverPlayer = this.currentPlayer;
    const undo = this.applyMove(m);
    const inCheck = this.isKingInCheck(moverPlayer);
    this.undoMove(undo);
    return !inCheck;
  }

  public isKingInCheck(player: Player): boolean {
    const pos = this.kingPos[player];
    if (!pos) return false;
    const opp = player === "player1" ? "player2" : "player1";
    return this.board.isSquareAttacked(pos, opp);
  }

  private generateCastlingMoves(): Move[] {
    const res: Move[] = [];
    const me = this.currentPlayer;
    const row = me === "player1" ? 7 : 0;
    if (this.isKingInCheck(me)) return [];

    const enemy = me === "player1" ? "player2" : "player1";
    const safe = (cols: number[]) =>
      cols.every((col) => !this.board.isSquareAttacked({ row, col }, enemy));
    const rights = this.board.castling[me];
    if (rights.K) {
      if (
        !this.board.getPieceAt({ row, col: 5 }) &&
        !this.board.getPieceAt({ row, col: 6 }) &&
        safe([4, 5, 6])
      ) {
        res.push({
          from: { row, col: 4 },
          to: { row, col: 6 },
          castle: me === "player1" ? "K" : "k",
        });
      }
    }
    if (rights.Q) {
      if (
        !this.board.getPieceAt({ row, col: 1 }) &&
        !this.board.getPieceAt({ row, col: 2 }) &&
        !this.board.getPieceAt({ row, col: 3 }) &&
        safe([4, 3, 2])
      ) {
        res.push({
          from: { row, col: 4 },
          to: { row, col: 2 },
          castle: me === "player1" ? "Q" : "q",
        });
      }
    }
    return res;
  }

  public applyMove(m: Move): UndoState {
    const moved = this.board.getPieceAt(m.from)!;
    const captured: { pos: Position; piece: Piece }[] = [];
    const prevEnPassant = this.board.enPassant
      ? { ...this.board.enPassant }
      : null;
    const prevCastling: CastlingRights = JSON.parse(
      JSON.stringify(this.board.castling)
    );
    const prevHalfmoveClock = this.halfmoveClock;
    const prevFullmoveNumber = this.fullmoveNumber;

    if (m.capturedPieces) {
      for (const pos of m.capturedPieces) {
        const cap = this.board.getPieceAt(pos);
        if (cap) {
          captured.push({ pos: { ...pos }, piece: cap });
          this.board.removePiece(pos);
        }
      }
    }

    if (m.castle) {
      const row = moved.player === "player1" ? 7 : 0;
      if (m.castle === "K" || m.castle === "k")
        this.board.movePiece({ row, col: 7 }, { row, col: 5 });
      else this.board.movePiece({ row, col: 0 }, { row, col: 3 });
    }

    this.board.movePiece(m.from, m.to);
    if (moved.type === "king") this.kingPos[moved.player] = { ...m.to };

    const wasPawn = moved.type === "pawn";
    if (m.promotion) moved.type = m.promotion;

    this.board.enPassant = null;
    if (wasPawn && Math.abs(m.to.row - m.from.row) === 2) {
      this.board.enPassant = {
        row: (m.to.row + m.from.row) / 2,
        col: m.to.col,
      };
    }

    this.updateCastlingRightsOnMove(moved, m.from);
    for (const rec of captured) this.updateCastlingRightsOnCapture(rec.pos);
    return {
      moved,
      from: m.from,
      to: m.to,
      captured,
      prevEnPassant,
      prevCastling,
      promotion: m.promotion ?? null,
      castle: m.castle ?? null,
      prevHalfmoveClock,
      prevFullmoveNumber,
    };
  }

  public undoMove(state: UndoState) {
    const {
      moved,
      from,
      to,
      captured,
      prevEnPassant,
      prevCastling,
      promotion,
      castle,
      prevHalfmoveClock,
      prevFullmoveNumber,
    } = state;
    if (promotion) moved.type = "pawn";

    if (castle) {
      const row = moved.player === "player1" ? 7 : 0;
      if (castle === "K" || castle === "k")
        this.board.movePiece({ row, col: 5 }, { row, col: 7 });
      else this.board.movePiece({ row, col: 3 }, { row, col: 0 });
    }

    this.board.movePiece(to, from);
    if (moved.type === "king") {
      this.kingPos[moved.player] = { ...from };
    }

    for (const rec of captured) this.board.placePiece(rec.piece, rec.pos);

    this.board.enPassant = prevEnPassant;
    this.board.castling = prevCastling;
    this.halfmoveClock = prevHalfmoveClock;
    this.fullmoveNumber = prevFullmoveNumber;
  }
  public applyNullMove() {
    const prevEnPassant = this.board.enPassant;
    const prevSide = this.currentPlayer;
    const prevHalfmove = this.halfmoveClock;
    const prevFullmove = this.fullmoveNumber;

    this.board.enPassant = null;
    if (this.currentPlayer === "player2") this.fullmoveNumber++;
    this.currentPlayer =
      this.currentPlayer === "player1" ? "player2" : "player1";
    this.halfmoveClock++;

    return { prevEnPassant, prevSide, prevHalfmove, prevFullmove };
  }
  public undoNullMove(st: {
    prevEnPassant: Position | null;
    prevSide: Player;
    prevHalfmove: number;
    prevFullmove: number;
  }) {
    this.board.enPassant = st.prevEnPassant;
    this.currentPlayer = st.prevSide;
    this.halfmoveClock = st.prevHalfmove;
    this.fullmoveNumber = st.prevFullmove;
  }

  private updateCastlingRightsOnMove(moved: Piece, from: Position) {
    if (moved.type === "king") {
      this.board.castling[moved.player] = { K: false, Q: false };
    } else if (moved.type === "rook") {
      if (moved.player === "player1" && from.row === 7) {
        if (from.col === 0) this.board.castling.player1.Q = false;
        if (from.col === 7) this.board.castling.player1.K = false;
      } else if (moved.player === "player2" && from.row === 0) {
        if (from.col === 0) this.board.castling.player2.Q = false;
        if (from.col === 7) this.board.castling.player2.K = false;
      }
    }
  }
  private updateCastlingRightsOnCapture(pos: Position) {
    if (pos.row === 7) {
      if (pos.col === 0) this.board.castling.player1.Q = false;
      if (pos.col === 7) this.board.castling.player1.K = false;
    }
    if (pos.row === 0) {
      if (pos.col === 0) this.board.castling.player2.Q = false;
      if (pos.col === 7) this.board.castling.player2.K = false;
    }
  }

  public positionKey(): string {
    const rows: string[] = [];
    for (let r = 0; r < 8; r++) {
      let row = "",
        empty = 0;
      for (let c = 0; c < 8; c++) {
        const p = this.board.getPieceAt({ row: r, col: c });
        if (!p) {
          empty++;
        } else {
          if (empty > 0) {
            row += empty;
            empty = 0;
          }
          row += this.pieceChar(p);
        }
      }
      if (empty > 0) row += empty;
      rows.push(row);
    }
    const side = this.currentPlayer === "player1" ? "w" : "b";
    const cr = this.castlingString();
    const ep = this.board.enPassant
      ? String.fromCharCode("a".charCodeAt(0) + this.board.enPassant.col) +
        (8 - this.board.enPassant.row)
      : "-";
    return `${rows.join("/")} ${side} ${cr} ${ep}`;
  }

  public toFEN(): string {
    const key = this.positionKey();
    return `${key} ${this.halfmoveClock} ${this.fullmoveNumber}`;
  }

  private pieceChar(p: Piece): string {
    const map: Record<PieceType, string> = {
      pawn: "p",
      knight: "n",
      bishop: "b",
      rook: "r",
      queen: "q",
      king: "k",
    };
    const ch = map[p.type] ?? "?";
    return p.player === "player1" ? ch.toUpperCase() : ch;
  }

  private castlingString(): string {
    const r = this.board.castling;
    const s =
      (r.player1.K ? "K" : "") +
      (r.player1.Q ? "Q" : "") +
      (r.player2.K ? "k" : "") +
      (r.player2.Q ? "q" : "");
    return s || "-";
  }

  private isInsufficientMaterial(): boolean {
    let pawns = 0,
      rooks = 0,
      queens = 0;
    let wB = 0,
      bB = 0,
      wN = 0,
      bN = 0;
    const bishopsSquares: { w: number[]; b: number[] } = { w: [], b: [] };

    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) {
        const p = this.board.getPieceAt({ row: r, col: c });
        if (!p) continue;
        switch (p.type) {
          case "pawn":
            pawns++;
            break;
          case "rook":
            rooks++;
            break;
          case "queen":
            queens++;
            break;
          case "bishop":
            if (p.player === "player1") {
              wB++;
              bishopsSquares.w.push((r + c) % 2);
            } else {
              bB++;
              bishopsSquares.b.push((r + c) % 2);
            }
            break;
          case "knight":
            if (p.player === "player1") wN++;
            else bN++;
            break;
        }
      }

    if (pawns > 0 || rooks > 0 || queens > 0) return false;
    const minors = wB + bB + wN + bN;
    if (minors <= 1) return true; // K vs K, K+N vs K, K+B vs K
    if (wN + bN === 0 && wB + bB > 0) {
      // Только слоны
      const allColors = [...bishopsSquares.w, ...bishopsSquares.b];
      return allColors.every((x) => x === allColors[0]);
    }
    if (wB + bB === 0 && wN <= 1 && bN <= 1) return true; // K+N vs K+N
    return false;
  }
}
