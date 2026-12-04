import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FREE_LIMITS,
  isProUntil,
  mockExamsTaken,
  partitionMistakes,
  questionsAnsweredToday,
  readDailyActivity,
  remainingFreeMockExams,
  remainingFreeQuestions,
} from './plan';
import { ACTIVITY_KEY } from './activity';
import { extendProUntil } from '../shared/billing';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size;
  },
});

describe('isProUntil', () => {
  const now = Date.parse('2026-12-01T12:00:00Z');
  it('returns false when missing or expired, true when in the future', () => {
    expect(isProUntil(null, now)).toBe(false);
    expect(isProUntil(undefined, now)).toBe(false);
    expect(isProUntil('2026-11-30T23:59:59Z', now)).toBe(false);
    expect(isProUntil('2026-12-02T00:00:00Z', now)).toBe(true);
  });
});

describe('questionsAnsweredToday & remainingFreeQuestions', () => {
  it('returns 0 answered and full limit when empty or missing', () => {
    expect(questionsAnsweredToday(null, '2026-12-01')).toBe(0);
    expect(questionsAnsweredToday([], '2026-12-01')).toBe(0);
    expect(remainingFreeQuestions([], '2026-12-01')).toBe(FREE_LIMITS.dailyQuestions);
  });

  it('counts only entries matching today and resets on the next calendar date', () => {
    const activity = [
      { date: '2026-11-30', questionsSolved: 30 },
      { date: '2026-12-01', questionsSolved: 12 },
    ];
    expect(questionsAnsweredToday(activity, '2026-12-01')).toBe(12);
    expect(remainingFreeQuestions(activity, '2026-12-01')).toBe(18);
    expect(questionsAnsweredToday(activity, '2026-12-02')).toBe(0);
    expect(remainingFreeQuestions(activity, '2026-12-02')).toBe(FREE_LIMITS.dailyQuestions);
  });

  it('clamps remaining free questions at 0 when over the cap', () => {
    const activity = [{ date: '2026-12-01', questionsSolved: 45 }];
    expect(questionsAnsweredToday(activity, '2026-12-01')).toBe(45);
    expect(remainingFreeQuestions(activity, '2026-12-01')).toBe(0);
  });

  it('ignores non-positive or malformed counts', () => {
    const activity = [
      { date: '2026-12-01', questionsSolved: -5 },
      { date: '2026-12-01', questionsSolved: Number.NaN },
      { date: '2026-12-01', questionsSolved: 7 },
    ];
    expect(questionsAnsweredToday(activity, '2026-12-01')).toBe(7);
  });
});

describe('mockExamsTaken & remainingFreeMockExams', () => {
  it('counts only completed mock exams', () => {
    const history = [
      { isMock: false, isCompleted: true },
      { isMock: true, isCompleted: false },
      { isMock: true, isCompleted: true },
    ];
    expect(mockExamsTaken(history)).toBe(1);
    expect(remainingFreeMockExams(history)).toBe(0);
  });

  it('handles empty/null history and multiple mocks', () => {
    expect(mockExamsTaken(null)).toBe(0);
    expect(remainingFreeMockExams([])).toBe(FREE_LIMITS.mockExams);
    expect(
      remainingFreeMockExams([
        { isMock: true, isCompleted: true },
        { isMock: true, isCompleted: true },
      ]),
    ).toBe(0);
  });
});

describe('partitionMistakes', () => {
  const makeMistakes = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      questionId: `q-${i + 1}`,
      timestamp: 1_000 + i * 100,
    }));

  it('returns the 20 most recent mistakes for Free users and counts the rest as hidden without deleting', () => {
    const input = makeMistakes(32);
    const snapshot = [...input];
    const res = partitionMistakes(input, false);

    expect(res.visible).toHaveLength(FREE_LIMITS.mistakes);
    expect(res.hidden).toHaveLength(12);
    expect(res.hiddenCount).toBe(12);
    expect(res.visible[0].questionId).toBe('q-32');
    expect(res.visible[19].questionId).toBe('q-13');
    expect(res.hidden[0].questionId).toBe('q-12');
    expect(input).toEqual(snapshot);
  });

  it('shows all mistakes with 0 hidden for Pro users', () => {
    const input = makeMistakes(32);
    const res = partitionMistakes(input, true);

    expect(res.visible).toHaveLength(32);
    expect(res.hidden).toHaveLength(0);
    expect(res.hiddenCount).toBe(0);
    expect(res.visible[0].questionId).toBe('q-32');
  });

  it('returns 0 hidden when within the free limit or empty', () => {
    expect(partitionMistakes([], false)).toEqual({ visible: [], hidden: [], hiddenCount: 0 });
    expect(partitionMistakes(null, false)).toEqual({ visible: [], hidden: [], hiddenCount: 0 });
    const small = makeMistakes(5);
    expect(partitionMistakes(small, false).hiddenCount).toBe(0);
    expect(partitionMistakes(small, false).visible).toHaveLength(5);
  });
});

describe('readDailyActivity', () => {
  beforeEach(() => store.clear());

  it('reads stored activity from localStorage and falls back safely on bad JSON', () => {
    expect(readDailyActivity()).toEqual([]);
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify([{ date: '2026-12-01', minutes: 5, questionsSolved: 10 }]));
    expect(readDailyActivity()).toEqual([{ date: '2026-12-01', minutes: 5, questionsSolved: 10 }]);
    localStorage.setItem(ACTIVITY_KEY, 'not-json');
    expect(readDailyActivity()).toEqual([]);
  });
});

describe('extendProUntil', () => {
  const now = Date.UTC(2026, 11, 4, 12, 0, 0);

  it('starts from now when user has no prior Pro or expired Pro', () => {
    expect(extendProUntil(null, 30, now)).toBe(new Date(now + 30 * 86_400_000).toISOString());
    const past = new Date(now - 5 * 86_400_000).toISOString();
    expect(extendProUntil(past, 30, now)).toBe(new Date(now + 30 * 86_400_000).toISOString());
  });

  it('extends from existing future proUntil without losing remaining days', () => {
    const future = new Date(now + 10 * 86_400_000).toISOString();
    expect(extendProUntil(future, 30, now)).toBe(new Date(now + 40 * 86_400_000).toISOString());
  });
});
