import { describe, it, expect } from 'vitest';
import type { Question, QuestionCategory } from '../types';
import {
  DAILY_LENGTH,
  dailyQuestions,
  dailyStreak,
  formatCountdown,
  formatShareText,
  msUntilMidnight,
} from './daily';

function makeQuestion(id: string, category: QuestionCategory = 'theory'): Question {
  return {
    id,
    question: `Question ${id}`,
    options: ['A', 'B', 'C', 'D'],
    answer: 0,
    explanation: `Explanation ${id}`,
    difficulty: 'medium',
    topic: 'General',
    reference: 'PFRS 1',
    category,
  };
}

describe('dailyQuestions', () => {
  const mixedPool: Question[] = [
    ...Array.from({ length: 20 }, (_, i) => makeQuestion(`far-t-${i}`, 'theory')),
    ...Array.from({ length: 5 }, (_, i) => makeQuestion(`far-p-${i}`, 'problem')),
  ];

  it('picks 5 distinct questions deterministically for the same date', () => {
    const a = dailyQuestions('2026-12-09', mixedPool);
    const b = dailyQuestions('2026-12-09', mixedPool);
    expect(a).toHaveLength(DAILY_LENGTH);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(new Set(a.map((q) => q.id)).size).toBe(DAILY_LENGTH);
  });

  it('changes selection across different dates', () => {
    const a = dailyQuestions('2026-12-09', mixedPool).map((q) => q.id);
    const b = dailyQuestions('2026-12-10', mixedPool).map((q) => q.id);
    expect(a).not.toEqual(b);
  });

  it('guarantees at least one problem question when available', () => {
    // 1 problem among 50 theory questions so naive sampling would almost always miss it
    const sparseProblems = [
      ...Array.from({ length: 50 }, (_, i) => makeQuestion(`t-${i}`, 'theory')),
      makeQuestion('p-only', 'problem'),
    ];
    for (const date of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-09', '2027-01-01']) {
      const picked = dailyQuestions(date, sparseProblems);
      expect(picked).toHaveLength(5);
      expect(picked.some((q) => q.category === 'problem')).toBe(true);
      expect(new Set(picked.map((q) => q.id)).size).toBe(5);
    }
  });

  it('handles theory-only pools, small pools, and empty pools without mutating input', () => {
    const theoryOnly = Array.from({ length: 8 }, (_, i) => makeQuestion(`t-${i}`, 'theory'));
    const snapshot = theoryOnly.map((q) => q.id);
    expect(dailyQuestions('2026-12-09', theoryOnly)).toHaveLength(5);
    expect(theoryOnly.map((q) => q.id)).toEqual(snapshot);

    expect(dailyQuestions('2026-12-09', theoryOnly.slice(0, 3))).toHaveLength(3);
    expect(dailyQuestions('2026-12-09', [])).toEqual([]);
  });
});

describe('dailyStreak', () => {
  it('returns 0 when no daily challenges have been completed', () => {
    expect(dailyStreak({}, '2026-12-09')).toBe(0);
    expect(dailyStreak({ 'lightning:FAR': 12, 'match:TAX': 40 }, '2026-12-09')).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    const best = {
      'daily:2026-12-09': 4,
      'daily:2026-12-08': 5,
      'daily:2026-12-07': 0,
      'daily:2026-12-05': 3, // gap on Dec 6
      'lightning:FAR': 15,
    };
    expect(dailyStreak(best, '2026-12-09')).toBe(3);
  });

  it('counts an active streak ending yesterday when today is not yet completed', () => {
    const best = {
      'daily:2026-12-08': 5,
      'daily:2026-12-07': 4,
    };
    expect(dailyStreak(best, '2026-12-09')).toBe(2);
  });

  it('returns 0 when both today and yesterday are missing', () => {
    const best = { 'daily:2026-12-07': 5 };
    expect(dailyStreak(best, '2026-12-09')).toBe(0);
  });

  it('handles month, leap-year, and year rollovers', () => {
    expect(
      dailyStreak({ 'daily:2026-03-01': 3, 'daily:2026-02-28': 4 }, '2026-03-01'),
    ).toBe(2);
    expect(
      dailyStreak({ 'daily:2028-03-01': 3, 'daily:2028-02-29': 4, 'daily:2028-02-28': 5 }, '2028-03-01'),
    ).toBe(3);
    expect(
      dailyStreak({ 'daily:2027-01-01': 5, 'daily:2026-12-31': 4 }, '2027-01-01'),
    ).toBe(2);
  });

  it('returns 0 for an invalid date string', () => {
    expect(dailyStreak({ 'daily:2026-12-09': 5 }, 'not-a-date')).toBe(0);
  });
});

describe('formatShareText', () => {
  it('formats exact per-question squares when results are provided', () => {
    expect(formatShareText('2026-12-09', 4, 5, [true, true, false, true, true])).toBe(
      'CEEPA Daily Challenge 2026-12-09: 4/5 🟩🟩🟥🟩🟩 — ceepa',
    );
  });

  it('falls back to score-based squares when per-question results are absent', () => {
    expect(formatShareText('2026-12-09', 3, 5)).toBe(
      'CEEPA Daily Challenge 2026-12-09: 3/5 🟩🟩🟩🟥🟥 — ceepa',
    );
  });
});

describe('msUntilMidnight / formatCountdown', () => {
  it('computes milliseconds until next local midnight', () => {
    const now = new Date(2026, 11, 9, 23, 59, 30, 0);
    expect(msUntilMidnight(now)).toBe(30_000);
  });

  it('formats countdown as HH:MM:SS and clamps negative values', () => {
    expect(formatCountdown(3_661_000)).toBe('01:01:01');
    expect(formatCountdown(0)).toBe('00:00:00');
    expect(formatCountdown(-5000)).toBe('00:00:00');
  });
});
