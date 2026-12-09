import { describe, it, expect } from 'vitest';
import { formatLeaderboardScore, LEADERBOARD_BOARDS } from './leaderboard';

describe('leaderboard helpers', () => {
  it('defines overall and every game board', () => {
    expect(LEADERBOARD_BOARDS.map((b) => b.id)).toEqual([
      'overall',
      'daily',
      'lightning',
      'match',
      'run',
      'crossword',
      'snl',
      'boss',
      'pet',
    ]);
  });

  it('formats scores for each board', () => {
    expect(formatLeaderboardScore('overall', 1250)).toBe('1,250 XP');
    expect(formatLeaderboardScore('lightning', 28)).toBe('28 pts');
    expect(formatLeaderboardScore('match', 19)).toBe('19s');
    expect(formatLeaderboardScore('run', 1)).toBe('1 run');
    expect(formatLeaderboardScore('run', 5)).toBe('5 runs');
    expect(formatLeaderboardScore('crossword', 7)).toBe('7 solved');
    expect(formatLeaderboardScore('snl', 1)).toBe('1 win');
    expect(formatLeaderboardScore('snl', 3)).toBe('3 wins');
    expect(formatLeaderboardScore('daily', 4)).toBe('4/5');
    expect(formatLeaderboardScore('boss', 1)).toBe('1 boss');
    expect(formatLeaderboardScore('pet', 42)).toBe('42 growth');
  });
});
