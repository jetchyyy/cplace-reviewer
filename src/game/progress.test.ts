import { describe, it, expect } from 'vitest';
import { loadProgress, defaultProgress, ensureToday, applyEvent } from './progress';
import type { GameEvent } from './missions';

const store = (value: string | null) => ({ getItem: () => value });
const ctx = { streak: 1 };
const correctTheory: GameEvent = { type: 'answer', subject: 'FAR', category: 'theory', correct: true, combo: 1, source: 'run' };

describe('loadProgress', () => {
  it('returns defaults for missing, invalid or malformed storage', () => {
    for (const v of [null, 'not json', '{"xp":', '{"xp":"lots"}', '[]']) {
      expect(() => loadProgress(store(v))).not.toThrow();
      expect(loadProgress(store(v)).xp).toBe(0);
    }
  });
  it('keeps valid stored fields', () => {
    const p = loadProgress(store('{"xp":120,"badges":["first_run"]}'));
    expect(p.xp).toBe(120);
    expect(p.badges).toEqual(['first_run']);
    expect(p.subjectStats.FAR).toEqual({ answered: 0, correct: 0 });
  });
  it('survives a storage that throws', () => {
    expect(loadProgress({ getItem: () => { throw new Error('blocked'); } }).xp).toBe(0);
  });
});

describe('ensureToday', () => {
  it('regenerates missions on a new day', () => {
    const p = ensureToday(defaultProgress(), '2026-11-27', null);
    const next = ensureToday(p, '2026-11-28', null);
    expect(next.missionsDate).toBe('2026-11-28');
    expect(next.missions.every((m) => m.id.startsWith('2026-11-28'))).toBe(true);
  });
  it('keeps missions and their progress on the same day', () => {
    const p = ensureToday(defaultProgress(), '2026-11-28', null);
    const advanced = { ...p, missions: p.missions.map((m, i) => (i === 0 ? { ...m, progress: 1 } : m)) };
    expect(ensureToday(advanced, '2026-11-28', null).missions[0].progress).toBe(1);
  });
});

describe('applyEvent', () => {
  const today = ensureToday(defaultProgress(), '2026-11-28', null);

  it('awards answer XP and records subject stats', () => {
    const r = applyEvent(today, correctTheory, ctx);
    expect(r.xpGained).toBeGreaterThanOrEqual(10);
    expect(r.progress.subjectStats.FAR).toEqual({ answered: 1, correct: 1 });
  });
  it('awards 0 XP for a wrong answer but still counts it', () => {
    const r = applyEvent(today, { ...correctTheory, correct: false }, ctx);
    expect(r.xpGained).toBe(0);
    expect(r.progress.subjectStats.FAR).toEqual({ answered: 1, correct: 0 });
  });
  it('pays a mission reward exactly once', () => {
    const p = { ...today, missions: [{ id: 'x', templateId: 'run', label: 'Finish a Quick Run', target: 1, progress: 0, reward: 40, done: false }] };
    const ev: GameEvent = { type: 'run_complete', correct: 3, total: 5 };
    const first = applyEvent(p, ev, ctx);
    expect(first.xpGained).toBe(40);
    expect(first.completedMissions).toHaveLength(1);
    const second = applyEvent(first.progress, ev, ctx);
    expect(second.xpGained).toBe(0);
    expect(second.completedMissions).toHaveLength(0);
  });
  it('flags a rank-up when crossing 500 XP', () => {
    const r = applyEvent({ ...today, xp: 495 }, correctTheory, ctx);
    expect(r.rankedUp).toBe(true);
  });
  it('keeps the best lightning score and fastest match time', () => {
    let p = applyEvent(today, { type: 'lightning_complete', subject: 'TAX', score: 12 }, ctx).progress;
    p = applyEvent(p, { type: 'lightning_complete', subject: 'TAX', score: 8 }, ctx).progress;
    expect(p.best['lightning:TAX']).toBe(12);
    p = applyEvent(p, { type: 'match_complete', subject: 'TAX', seconds: 40 }, ctx).progress;
    p = applyEvent(p, { type: 'match_complete', subject: 'TAX', seconds: 55 }, ctx).progress;
    expect(p.best['match:TAX']).toBe(40);
  });
  it('awards lightning, crossword and snl XP', () => {
    expect(applyEvent({ ...today, missions: [] }, { type: 'lightning_complete', subject: 'ALL', score: 4 }, ctx).xpGained).toBe(20);
    expect(applyEvent({ ...today, missions: [] }, { type: 'crossword_complete', subject: 'ALL', hints: 1 }, ctx).xpGained).toBe(60);
    expect(applyEvent({ ...today, missions: [] }, { type: 'snl_win' }, ctx).xpGained).toBe(50);
  });
  it('counts a Daily Challenge once per date', () => {
    const e = { type: 'daily_complete' as const, date: '2026-12-09', score: 4, total: 5 };
    const first = applyEvent({ ...today, missions: [] }, e, ctx);
    expect(first.xpGained).toBe(30);
    expect(first.progress.best['daily:2026-12-09']).toBe(4);
    const again = applyEvent(first.progress, { ...e, score: 5 }, ctx);
    expect(again.xpGained).toBe(0);
    expect(again.progress.best['daily:2026-12-09']).toBe(4);
  });
  it('awards boss and puzzle XP', () => {
    const boss = applyEvent({ ...today, missions: [] }, { type: 'boss_win', subject: 'FAR' }, ctx);
    expect(boss.xpGained).toBe(80);
    expect(boss.progress.counters.bossWins).toBe(1);
    const puzzle = applyEvent({ ...today, missions: [] }, { type: 'puzzle_complete', game: 'spot', correct: 3, total: 5 }, ctx);
    expect(puzzle.xpGained).toBe(30);
    expect(puzzle.progress.best['spot:best']).toBe(3);
  });
});
