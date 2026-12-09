import { describe, it, expect } from 'vitest';
import { evaluateBadges, BADGES } from './badges';
import { defaultProgress, applyEvent, ensureToday } from './progress';

const p0 = () => defaultProgress();

describe('evaluateBadges', () => {
  it('awards nothing on fresh progress', () => {
    expect(evaluateBadges(p0(), { streak: 0 })).toEqual([]);
  });
  it('awards first_run after one run', () => {
    const p = p0();
    p.counters.runs = 1;
    expect(evaluateBadges(p, { streak: 0 })).toContain('first_run');
  });
  it('does not return a badge already earned', () => {
    const p = p0();
    p.counters.runs = 1;
    p.badges = ['first_run'];
    expect(evaluateBadges(p, { streak: 0 })).not.toContain('first_run');
  });
  it('awards subject_80 only with at least 20 answers at 80%', () => {
    const p = p0();
    p.subjectStats.TAX = { answered: 20, correct: 16 };
    p.subjectStats.FAR = { answered: 19, correct: 19 };
    const got = evaluateBadges(p, { streak: 0 });
    expect(got).toContain('subject_80_TAX');
    expect(got).not.toContain('subject_80_FAR');
  });
  it('awards every rank badge reached', () => {
    const p = p0();
    p.xp = 1500;
    const got = evaluateBadges(p, { streak: 0 });
    expect(got).toEqual(expect.arrayContaining(['rank_staff', 'rank_senior']));
    expect(got).not.toContain('rank_manager');
  });
  it('awards streak_7 but not streak_30 at a 7-day streak', () => {
    const got = evaluateBadges(p0(), { streak: 7 });
    expect(got).toContain('streak_7');
    expect(got).not.toContain('streak_30');
  });
  it('awards lightning_20 from best scores', () => {
    const p = p0();
    p.best['lightning:MAS'] = 21;
    expect(evaluateBadges(p, { streak: 0 })).toContain('lightning_20');
  });
  it('defines every badge it can award', () => {
    const p = p0();
    p.xp = 20000;
    p.counters = { ...p.counters, runs: 1, crosswords: 1, crosswordsNoHint: 1, snlWins: 1, flawlessRuns: 1 };
    p.best['lightning:ALL'] = 30;
    for (const s of Object.keys(p.subjectStats) as (keyof typeof p.subjectStats)[]) p.subjectStats[s] = { answered: 20, correct: 20 };
    const ids = new Set(BADGES.map((b) => b.id));
    for (const id of evaluateBadges(p, { streak: 30 })) expect(ids.has(id)).toBe(true);
  });
});

describe('applyEvent with badges', () => {
  it('returns and stores newly earned badges', () => {
    const p = ensureToday(defaultProgress(), '2026-11-28', null);
    const r = applyEvent(p, { type: 'run_complete', correct: 5, total: 5 }, { streak: 1 });
    expect(r.newBadges).toEqual(expect.arrayContaining(['first_run', 'flawless_run']));
    expect(r.progress.badges).toEqual(expect.arrayContaining(['first_run', 'flawless_run']));
    const again = applyEvent(r.progress, { type: 'run_complete', correct: 5, total: 5 }, { streak: 1 });
    expect(again.newBadges).toEqual([]);
  });
});
