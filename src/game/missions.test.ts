import { describe, it, expect } from 'vitest';
import { generateDailyMissions, advanceMissions, weakestSubject, type GameEvent } from './missions';

const answer = (over: Partial<Extract<GameEvent, { type: 'answer' }>> = {}): GameEvent => ({
  type: 'answer', subject: 'TAX', category: 'theory', correct: true, combo: 1, source: 'run', ...over,
});

describe('generateDailyMissions', () => {
  it('returns exactly 3 missions with distinct templates and rewards 40-80', () => {
    const ms = generateDailyMissions('2026-11-28', null);
    expect(ms).toHaveLength(3);
    expect(new Set(ms.map((m) => m.templateId)).size).toBe(3);
    for (const m of ms) {
      expect(m.reward).toBeGreaterThanOrEqual(40);
      expect(m.reward).toBeLessThanOrEqual(80);
      expect(m.progress).toBe(0);
      expect(m.done).toBe(false);
    }
  });

  it('is stable for the same date and subject', () => {
    expect(generateDailyMissions('2026-11-28', 'TAX')).toEqual(generateDailyMissions('2026-11-28', 'TAX'));
  });

  it('changes from day to day', () => {
    const a = generateDailyMissions('2026-11-28', null).map((m) => m.label);
    const b = generateDailyMissions('2026-11-29', null).map((m) => m.label);
    expect(a).not.toEqual(b);
  });

  it('leans toward the weakest subject', () => {
    for (const d of ['2026-11-28', '2026-12-01', '2027-01-15']) {
      expect(generateDailyMissions(d, 'TAX').some((m) => m.label.includes('TAX'))).toBe(true);
    }
  });
});

describe('advanceMissions', () => {
  const base = generateDailyMissions('2026-11-28', 'TAX');
  const taxMission = base.find((m) => m.label.includes('TAX'))!;

  it('counts matching correct answers and caps at the target', () => {
    const cat = taxMission.templateId.startsWith('problem') ? 'problem' : 'theory';
    let ms = base;
    for (let i = 0; i < taxMission.target + 3; i++) ms = advanceMissions(ms, answer({ category: cat }));
    const m = ms.find((x) => x.id === taxMission.id)!;
    expect(m.progress).toBe(m.target);
    expect(m.done).toBe(true);
  });

  it('ignores wrong answers', () => {
    const ms = advanceMissions(base, answer({ correct: false }));
    expect(ms.find((x) => x.id === taxMission.id)!.progress).toBe(0);
  });

  it('does not mutate the input', () => {
    advanceMissions(base, answer());
    expect(base.every((m) => m.progress === 0)).toBe(true);
  });
});

describe('weakestSubject', () => {
  const q = (n: number) => Array.from({ length: n });
  it('picks the subject with the lowest quiz accuracy', () => {
    const history = [
      { subjectId: 'FAR', score: 9, questions: q(10) },
      { subjectId: 'TAX', score: 4, questions: q(10) },
    ];
    expect(weakestSubject(history, [])).toBe('TAX');
  });
  it('falls back to the subject with the most mistakes', () => {
    expect(weakestSubject([], [{ subjectCode: 'AUD' }, { subjectCode: 'AUD' }, { subjectCode: 'MAS' }])).toBe('AUD');
  });
  it('returns null with no data', () => {
    expect(weakestSubject([], [])).toBeNull();
  });
});
