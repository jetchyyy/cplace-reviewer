import { describe, it, expect } from 'vitest';
import { recordStudyActivity, logMistake, currentStreak, liveStreak } from './activity';

function memStorage(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}
const read = (s: Storage, k: string) => JSON.parse(s.getItem(k) ?? 'null');

describe('recordStudyActivity', () => {
  it('starts a streak of 1 and logs today', () => {
    const s = memStorage();
    expect(recordStudyActivity({ questionsAnswered: 5, correct: 3, seconds: 90 }, '2026-11-28', s).streak).toBe(1);
    expect(read(s, 'cpa-daily-activity')).toEqual([{ date: '2026-11-28', minutes: 2, questionsSolved: 5 }]);
    expect(read(s, 'cpa-user-stats')).toMatchObject({ streak: 1, totalQuestionsAttempted: 5, totalCorrectQuestions: 3, totalStudyTime: 2 });
  });
  it('adds up activity on the same day without changing the streak', () => {
    const s = memStorage();
    recordStudyActivity({ questionsAnswered: 5, correct: 3, seconds: 60 }, '2026-11-28', s);
    expect(recordStudyActivity({ questionsAnswered: 2, correct: 2, seconds: 60 }, '2026-11-28', s).streak).toBe(1);
    expect(read(s, 'cpa-daily-activity')[0]).toEqual({ date: '2026-11-28', minutes: 2, questionsSolved: 7 });
  });
  it('increases the streak on the next day and resets after a gap', () => {
    const s = memStorage();
    recordStudyActivity({ questionsAnswered: 1, correct: 1, seconds: 10 }, '2026-11-28', s);
    expect(recordStudyActivity({ questionsAnswered: 1, correct: 1, seconds: 10 }, '2026-11-29', s).streak).toBe(2);
    expect(recordStudyActivity({ questionsAnswered: 1, correct: 1, seconds: 10 }, '2026-12-02', s).streak).toBe(1);
    expect(currentStreak(s)).toBe(1);
  });
  it('does not throw when storage is broken', () => {
    const broken = { ...memStorage(), getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); } } as Storage;
    expect(() => recordStudyActivity({ questionsAnswered: 1, correct: 1, seconds: 1 }, '2026-11-28', broken)).not.toThrow();
  });
});

describe('logMistake', () => {
  it('stores a question once', () => {
    const s = memStorage();
    logMistake({ questionId: 'tax-001', subjectCode: 'TAX', userAnswer: 2 }, s);
    logMistake({ questionId: 'tax-001', subjectCode: 'TAX', userAnswer: 1 }, s);
    expect(read(s, 'cpa-mistakes')).toHaveLength(1);
    expect(read(s, 'cpa-mistakes')[0]).toMatchObject({ questionId: 'tax-001', subjectCode: 'TAX', userAnswer: 2 });
  });
});

describe('liveStreak', () => {
  it('keeps the streak when the last study day is today or yesterday', () => {
    expect(liveStreak({ streak: 5, lastActiveDate: '2026-11-30' }, '2026-11-30')).toBe(5);
    expect(liveStreak({ streak: 5, lastActiveDate: '2026-11-29' }, '2026-11-30')).toBe(5);
  });
  it('shows 0 once a day has been missed', () => {
    expect(liveStreak({ streak: 5, lastActiveDate: '2026-11-28' }, '2026-11-30')).toBe(0);
  });
  it('shows 0 with no study yet', () => {
    expect(liveStreak(null)).toBe(0);
    expect(liveStreak({ streak: 0, lastActiveDate: null })).toBe(0);
  });
});
