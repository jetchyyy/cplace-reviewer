import { describe, expect, it } from 'vitest';
import { SPOT_THE_ERROR_PUZZLES } from '../data/spotTheError';
import { seededRandom } from './random';
import {
  buildSpotRound,
  filterPuzzlesBySubject,
  formatPeso,
  scoreSpotAttempt,
  SPOT_BASE_POINTS,
  SPOT_MAX_TIME_BONUS,
  SPOT_ROUND_SIZE,
} from './spotError';

describe('SPOT_THE_ERROR_PUZZLES dataset integrity', () => {
  it('contains at least 25 puzzles', () => {
    expect(SPOT_THE_ERROR_PUZZLES.length).toBeGreaterThanOrEqual(25);
  });

  it('has unique puzzle ids', () => {
    const ids = SPOT_THE_ERROR_PUZZLES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has valid errorIndex within lines and 5–9 lines per puzzle', () => {
    for (const puzzle of SPOT_THE_ERROR_PUZZLES) {
      expect(puzzle.lines.length, puzzle.id).toBeGreaterThanOrEqual(5);
      expect(puzzle.lines.length, puzzle.id).toBeLessThanOrEqual(9);
      expect(Number.isInteger(puzzle.errorIndex), puzzle.id).toBe(true);
      expect(puzzle.errorIndex, puzzle.id).toBeGreaterThanOrEqual(0);
      expect(puzzle.errorIndex, puzzle.id).toBeLessThan(puzzle.lines.length);
      expect(puzzle.explanation.trim().length, puzzle.id).toBeGreaterThan(0);
      expect(puzzle.fix.trim().length, puzzle.id).toBeGreaterThan(0);
    }
  });
});

describe('filterPuzzlesBySubject & buildSpotRound', () => {
  it('filters to matching subject when present', () => {
    const farOnly = filterPuzzlesBySubject(SPOT_THE_ERROR_PUZZLES, 'FAR');
    expect(farOnly.length).toBeGreaterThan(0);
    expect(farOnly.every((p) => p.subject === 'FAR')).toBe(true);
  });

  it('falls back to all puzzles when subject is ALL or unmatched', () => {
    expect(filterPuzzlesBySubject(SPOT_THE_ERROR_PUZZLES, 'ALL')).toHaveLength(SPOT_THE_ERROR_PUZZLES.length);
    expect(filterPuzzlesBySubject(SPOT_THE_ERROR_PUZZLES, 'TAX')).toHaveLength(SPOT_THE_ERROR_PUZZLES.length);
  });

  it('builds a round of 5 unique puzzles deterministically with a seeded RNG', () => {
    const r1 = buildSpotRound(SPOT_THE_ERROR_PUZZLES, 'ALL', SPOT_ROUND_SIZE, seededRandom('spot-seed'));
    const r2 = buildSpotRound(SPOT_THE_ERROR_PUZZLES, 'ALL', SPOT_ROUND_SIZE, seededRandom('spot-seed'));
    expect(r1).toHaveLength(SPOT_ROUND_SIZE);
    expect(r1.map((p) => p.id)).toEqual(r2.map((p) => p.id));
    expect(new Set(r1.map((p) => p.id)).size).toBe(SPOT_ROUND_SIZE);
  });
});

describe('scoreSpotAttempt', () => {
  it('awards full base points and full time bonus on a fast first try', () => {
    const res = scoreSpotAttempt({ correct: true, attempt: 1, elapsedSeconds: 6 });
    expect(res).toEqual({
      basePoints: SPOT_BASE_POINTS,
      timeBonus: SPOT_MAX_TIME_BONUS,
      total: SPOT_BASE_POINTS + SPOT_MAX_TIME_BONUS,
    });
  });

  it('awards half base points and half time bonus on a second try', () => {
    const res = scoreSpotAttempt({ correct: true, attempt: 2, elapsedSeconds: 5 });
    expect(res).toEqual({
      basePoints: 50,
      timeBonus: 25,
      total: 75,
    });
  });

  it('gives 0 time bonus when slow and 0 total points when incorrect', () => {
    expect(scoreSpotAttempt({ correct: true, attempt: 1, elapsedSeconds: 60 })).toEqual({
      basePoints: 100,
      timeBonus: 0,
      total: 100,
    });
    expect(scoreSpotAttempt({ correct: false, attempt: 2, elapsedSeconds: 5 })).toEqual({
      basePoints: 0,
      timeBonus: 0,
      total: 0,
    });
  });
});

describe('formatPeso', () => {
  it('formats positive, zero, and negative amounts with ₱ and thousands separators', () => {
    expect(formatPeso(1250000)).toBe('₱1,250,000');
    expect(formatPeso(0)).toBe('₱0');
    expect(formatPeso(-35000)).toBe('(₱35,000)');
  });
});
