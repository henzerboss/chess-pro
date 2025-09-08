// src/services/StatsManager.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Difficulty } from 'src/core/difficulty';

export type GameResult = 'win' | 'loss' | 'draw';

export interface Stats {
  [variant: string]: {
    [difficulty in Difficulty]?: {
      wins: number;
      losses: number;
      draws: number;
      /** лучший результат победы в секундах (меньше = лучше) */
      bestTimeSec?: number;
    };
  };
}

const STATS_KEY = 'game-stats';

export const StatsManager = {
  async loadStats(): Promise<Stats> {
    try {
      const statsJson = await AsyncStorage.getItem(STATS_KEY);
      return statsJson ? JSON.parse(statsJson) : {};
    } catch (e) {
      console.error('Failed to load stats.', e);
      return {};
    }
  },

  async recordGame(
    variant: string,
    difficulty: Difficulty,
    result: GameResult,
    timeSec?: number
  ) {
    const stats = await this.loadStats();

    if (!stats[variant]) {
      stats[variant] = {};
    }
    if (!stats[variant][difficulty]) {
      stats[variant][difficulty] = { wins: 0, losses: 0, draws: 0 };
    }

    const bucket = stats[variant][difficulty]!;

    // обновляем счётчики
    if (result === 'win') {
      bucket.wins++;
      // обновляем рекорд времени (если передан)
      if (typeof timeSec === 'number') {
        if (!bucket.bestTimeSec || timeSec < bucket.bestTimeSec) {
          bucket.bestTimeSec = timeSec;
        }
      }
    } else if (result === 'loss') {
      bucket.losses++;
    } else {
      bucket.draws++;
    }

    try {
      await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch (e) {
      console.error('Failed to save stats.', e);
    }
  },

  /** очистка всей статистики */
  async resetStats() {
    try {
      await AsyncStorage.removeItem(STATS_KEY);
    } catch (e) {
      console.error('Failed to reset stats.', e);
    }
  },
};
