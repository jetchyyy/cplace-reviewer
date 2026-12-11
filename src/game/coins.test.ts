import { describe, expect, it } from 'vitest';
import { coinsForEvent, pickChoicesToRemove, removableChoices } from './coins';
import { claimDailyCoinBonus, recordEvents, spendCoins } from './store';
import { loadProgress } from './progress';
import type { GameEvent } from './missions';

function memStorage(init: Record<string, string> = {}): Storage {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}
const ans = (correct: boolean): GameEvent => ({ type: 'answer', subject: 'TAX', category: 'theory', correct, combo: 0, source: 'quiz' });
const today = '2026-12-12';

describe('earning coins', () => {
  it('pays 1 per answer and 1 more when correct', () => {
    expect(coinsForEvent(ans(false))).toBe(1);
    expect(coinsForEvent(ans(true))).toBe(2);
  });

  it('adds coins to saved progress as answers are recorded', () => {
    const s = memStorage();
    recordEvents([ans(true), ans(false), ans(true)], { storage: s, today });
    // 5 from answers, plus 5 per mission those answers happened to complete
    expect(loadProgress(s).coins).toBeGreaterThanOrEqual(5);
  });

  it('pays Match per pair', () => {
    expect(coinsForEvent({ type: 'match_complete', subject: 'ALL', seconds: 30, pairs: 6 })).toBe(12);
  });

  it('reads old saves without coins as zero', () => {
    const s = memStorage({ 'cpa-game-progress': JSON.stringify({ xp: 120 }) });
    expect(loadProgress(s).coins).toBe(0);
  });
});

describe('spending coins', () => {
  it('deducts the price when the balance covers it', () => {
    const s = memStorage({ 'cpa-game-progress': JSON.stringify({ coins: 12 }) });
    expect(spendCoins(10, { storage: s, today })?.coins).toBe(2);
    expect(loadProgress(s).coins).toBe(2);
  });

  it('refuses and changes nothing when the balance is too low', () => {
    const s = memStorage({ 'cpa-game-progress': JSON.stringify({ coins: 4 }) });
    expect(spendCoins(5, { storage: s, today })).toBeNull();
    expect(loadProgress(s).coins).toBe(4);
  });
});

describe('Pro daily bonus', () => {
  it('is granted once per day', () => {
    const s = memStorage();
    expect(claimDailyCoinBonus(30, { storage: s, today })).toBe(30);
    expect(claimDailyCoinBonus(30, { storage: s, today })).toBe(0);
    expect(claimDailyCoinBonus(30, { storage: s, today: '2026-12-13' })).toBe(30);
    expect(loadProgress(s).coins).toBe(60);
  });
});

describe('removing choices', () => {
  it('never removes the answer and always leaves one wrong choice', () => {
    for (let seed = 0; seed < 50; seed++) {
      let n = seed;
      const rng = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
      const removed = new Set(pickChoicesToRemove(4, 2, new Set(), 2, rng));
      expect(removed.has(2)).toBe(false);
      expect(removed.size).toBe(2);
      // a further removal is not possible: only one wrong choice remains
      expect(pickChoicesToRemove(4, 2, removed, 1, rng)).toEqual([]);
    }
  });

  it('lists wrong choices that are still showing', () => {
    expect(removableChoices(4, 0, new Set([1]))).toEqual([2, 3]);
  });
});

describe('XP for every correct answer', () => {
  it('Swipe Cards pays XP for "Got it" only', () => {
    const s = memStorage();
    expect(recordEvents([{ type: 'swipe_review', gotIt: true }], { storage: s, today }).xpGained).toBeGreaterThanOrEqual(5);
    const before = loadProgress(s).xp;
    recordEvents([{ type: 'swipe_review', gotIt: false }], { storage: s, today });
    expect(loadProgress(s).xp - before).toBeLessThan(5 + 1); // only a mission reward could add more
  });

  it('leaving a round early still pays for correct answers, without counting a finished round', () => {
    const s = memStorage();
    const r = recordEvents([{ type: 'round_exit', game: 'spot', answered: 3, correct: 2 }], { storage: s, today });
    expect(r.xpGained).toBe(20);
    const p = loadProgress(s);
    expect(p.counters.puzzles).toBe(0);
    expect(p.best['spot:best']).toBeUndefined();
    expect(p.coins).toBe(5);
  });

  it('pays nothing when nothing was answered correctly', () => {
    const s = memStorage();
    expect(recordEvents([{ type: 'round_exit', game: 'match', answered: 0, correct: 0 }], { storage: s, today }).xpGained).toBe(0);
  });
});
