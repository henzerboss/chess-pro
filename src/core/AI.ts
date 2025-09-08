// src/core/AI.ts
import type { Difficulty } from './difficulty';
import { Game } from './Game';
import { Move, PieceType } from './types';

const STOCKFISH_LEVELS: Record<Difficulty, { skill: number; movetime: number }> = {
  beginner:    { skill: 1,  movetime: 500  },
  casual:      { skill: 5,  movetime: 800  },
  club:        { skill: 10, movetime: 1200 },
  expert:      { skill: 15, movetime: 1800 },
  grandmaster: { skill: 20, movetime: 2500 },
};

export class AI {
  private isReady = false;
  private pendingResolve: ((moveUci: string) => void) | null = null;
  public sendCommandToWebView: (command: string) => void;

  constructor(sendCommandCallback: (command: string) => void) {
    this.sendCommandToWebView = sendCommandCallback;
  }

  public onMessage(rawMessage: string) {
    // Игнор диагностического шума из лоадера/воркера
    if (
      rawMessage.startsWith('[LOADER]') ||
      rawMessage.startsWith('[WORKER_') ||
      rawMessage.startsWith('[BOOT_ERROR]')
    ) return;

    if (rawMessage.includes('uciok')) {
      if (!this.isReady) {
        this.isReady = true;
        this.sendCommandToWebView('isready');
        this.sendCommandToWebView('ucinewgame');
      }
      return;
    }

    if (rawMessage.startsWith('bestmove')) {
      const bestMoveUci = rawMessage.split(' ')[1];
      const resolver = this.pendingResolve;
      this.pendingResolve = null;       // сбрасываем, чтобы не поймать старый ответ
      if (resolver) resolver(bestMoveUci);
    }
  }

  public stop() {
    this.sendCommandToWebView('stop');
    this.pendingResolve = null;
  }

  private async ensureReady(): Promise<boolean> {
    if (this.isReady) return true;
    await new Promise(r => setTimeout(r, 300));
    return this.isReady;
  }

  private uciToMove(game: Game, uci: string): Move | null {
    if (!uci || uci.length < 4) return null;
    const fromCol = uci.charCodeAt(0) - 97;
    const fromRow = 8 - parseInt(uci[1], 10);
    const toCol   = uci.charCodeAt(2) - 97;
    const toRow   = 8 - parseInt(uci[3], 10);
    const promotionChar = uci[4];

    const legal = game.getAllPossibleMovesForCurrentPlayer();
    const promoMap: Record<string, PieceType> = { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' };

    const found = legal.find(m => {
      const base =
        m.from.row === fromRow &&
        m.from.col === fromCol &&
        m.to.row   === toRow   &&
        m.to.col   === toCol;
      if (!base) return false;
      if (promotionChar) return m.promotion === promoMap[promotionChar];
      return !m.promotion;
    });

    return found ?? legal.find(m =>
      m.from.row === fromRow && m.from.col === fromCol && m.to.row === toRow && m.to.col === toCol
    ) ?? null;
  }

  public async findBestMove(game: Game, difficulty: Difficulty): Promise<Move | null> {
    if (!(await this.ensureReady())) {
      // движок не успел подняться — не блокируем UI
      const moves = game.getAllPossibleMovesForCurrentPlayer();
      return moves.length ? moves[Math.floor(Math.random() * moves.length)] : null;
    }

    // ❗ Отменяем любой прошлый поиск, чтобы не было гонок подсказка/ход ИИ
    this.stop();
    await new Promise(r => setTimeout(r, 20)); // микропаузa для движка

    const level = STOCKFISH_LEVELS[difficulty] || STOCKFISH_LEVELS.club;
    const fen = game.toFEN();

    this.sendCommandToWebView(`setoption name Skill Level value ${level.skill}`);
    this.sendCommandToWebView(`position fen ${fen}`);
    this.sendCommandToWebView(`go movetime ${level.movetime}`);

    return new Promise((resolve) => {
      this.pendingResolve = (uciMove: string) => {
        const move = this.uciToMove(game, uciMove);
        resolve(move);
      };
    });
  }
}
