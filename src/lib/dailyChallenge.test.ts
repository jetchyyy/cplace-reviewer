import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  DAILY_CHALLENGE_COUNT,
  getDailyChallengeQuestions,
  readDailyChallengeResult,
  saveDailyChallengeResult,
} from './dailyChallenge';

describe('dailyChallenge', () => {
  const store = new Map<string, string>();

  beforeEach(() => {
    store.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => {
        store.clear();
      },
    });
  });

  it('returns the same deterministic 10 questions for a given track and date', () => {
    const a = getDailyChallengeQuestions('cpa', ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS'], '2026-12-05');
    const b = getDailyChallengeQuestions('cpa', ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS'], '2026-12-05');
    const nextDay = getDailyChallengeQuestions('cpa', ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS'], '2026-12-06');

    expect(a).toHaveLength(DAILY_CHALLENGE_COUNT);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(a.map((q) => q.options)).toEqual(b.map((q) => q.options));
    expect(a.map((q) => q.id)).not.toEqual(nextDay.map((q) => q.id));
  });

  it('scopes daily challenge questions to technician tracks', () => {
    const qs = getDailyChallengeQuestions('ctb', ['CTB'], '2026-12-05');
    expect(qs).toHaveLength(DAILY_CHALLENGE_COUNT);
    for (const q of qs) {
      expect(q.id.startsWith('ctb-')).toBe(true);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThanOrEqual(3);
    }
  });

  it('stores and retrieves completion only for today', () => {
    expect(readDailyChallengeResult('cpa', '2026-12-05')).toBeNull();
    saveDailyChallengeResult('cpa', 8, 10, '2026-12-05');
    expect(readDailyChallengeResult('cpa', '2026-12-05')).toEqual({ score: 8, total: 10 });
    expect(readDailyChallengeResult('cpa', '2026-12-06')).toBeNull();
    expect(readDailyChallengeResult('ctt', '2026-12-05')).toBeNull();
  });
});
