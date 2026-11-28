import { describe, it, expect } from 'vitest';
import { seededRandom, dateKey, shuffleWith, pick } from './random';

describe('seededRandom', () => {
  it('is deterministic for the same seed', () => {
    const a = seededRandom('2026-11-28');
    const b = seededRandom('2026-11-28');
    const xs = Array.from({ length: 5 }, () => a());
    const ys = Array.from({ length: 5 }, () => b());
    expect(xs).toEqual(ys);
  });

  it('differs for different seeds', () => {
    expect(seededRandom('a')()).not.toBe(seededRandom('b')());
  });

  it('returns values in [0, 1)', () => {
    const r = seededRandom('range');
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('dateKey', () => {
  it('formats local date as YYYY-MM-DD, zero padded', () => {
    expect(dateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('shuffleWith / pick', () => {
  it('returns a permutation without mutating the input', () => {
    const input = [1, 2, 3, 4];
    const out = shuffleWith(seededRandom('a'), input);
    expect(input).toEqual([1, 2, 3, 4]);
    expect([...out].sort()).toEqual([1, 2, 3, 4]);
  });

  it('pick returns an element of the list', () => {
    expect(['x', 'y']).toContain(pick(seededRandom('p'), ['x', 'y']));
  });
});
