import { describe, it, expect } from 'vitest';
import { recordEvents } from './store';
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
const ans = (correct: boolean, combo: number): GameEvent => ({ type: 'answer', subject: 'TAX', category: 'theory', correct, combo, source: 'quiz' });

describe('recordEvents', () => {
  it('applies events in order, saves, and sets today\'s missions', () => {
    const s = memStorage();
    const r = recordEvents([ans(true, 1), ans(true, 2), ans(false, 0)], { storage: s, today: '2026-11-28' });
    expect(r.xpGained).toBeGreaterThanOrEqual(22);
    const saved = loadProgress(s);
    expect(saved.xp).toBe(r.progress.xp);
    expect(saved.missionsDate).toBe('2026-11-28');
    expect(saved.subjectStats.TAX).toEqual({ answered: 3, correct: 2 });
  });
  it('leans missions toward the weakest subject in quiz history', () => {
    const s = memStorage({ 'cpa-quiz-history': JSON.stringify([{ subjectId: 'AUD', score: 1, questions: [1, 2, 3, 4] }]) });
    const r = recordEvents([], { storage: s, today: '2026-11-28' });
    expect(r.progress.missions.some((m) => m.label.includes('AUD'))).toBe(true);
  });
});
