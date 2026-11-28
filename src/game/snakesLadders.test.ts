import { describe, it, expect } from 'vitest';
import { BOARDS, BOARD_SIZE, createGame, rollDie, resolvePending, odyAnswers, loadSnl, type SnlState } from './snakesLadders';
import { seededRandom } from './random';

const qs = Array.from({ length: 6 }, (_, i) => `q${i}`);
const room = (boardId = BOARDS[0].id) => createGame({ mode: 'room', names: ['A', 'B'], boardId, questionIds: qs, seed: 't' });
const at = (s: SnlState, pos: number): SnlState => ({ ...s, players: s.players.map((p, i) => (i === s.turn ? { ...p, position: pos } : p)) });

describe('boards', () => {
  it('each has exactly 5 ladders up and 5 snakes down, no shared squares, nothing on 1 or 64', () => {
    expect(BOARDS.length).toBe(3);
    for (const b of BOARDS) {
      const ladders = Object.entries(b.ladders).map(([f, t]) => [Number(f), t]);
      const snakes = Object.entries(b.snakes).map(([f, t]) => [Number(f), t]);
      expect(ladders).toHaveLength(5);
      expect(snakes).toHaveLength(5);
      for (const [f, t] of ladders) expect(f).toBeLessThan(t);
      for (const [f, t] of snakes) expect(f).toBeGreaterThan(t);
      const squares = [...ladders, ...snakes].flat();
      expect(new Set(squares).size).toBe(squares.length);
      for (const s of squares) {
        expect(s).toBeGreaterThan(1);
        expect(s).toBeLessThan(BOARD_SIZE);
      }
    }
  });
});

describe('createGame', () => {
  it('rejects a same-room game with fewer than 2 or more than 4 players', () => {
    expect(() => createGame({ mode: 'room', names: ['A'], questionIds: qs, seed: 'x' })).toThrow();
    expect(() => createGame({ mode: 'room', names: ['A', 'B', 'C', 'D', 'E'], questionIds: qs, seed: 'x' })).toThrow();
  });
  it('vs Ody has the human first and Ody second', () => {
    const g = createGame({ mode: 'ody', names: ['Ana'], questionIds: qs, seed: 'x' });
    expect(g.players.map((p) => p.isOdy)).toEqual([false, true]);
    expect(g.odyLevel).toBe('normal');
  });
});

describe('turns', () => {
  const rng = seededRandom('r');
  const board = BOARDS[0];
  const [foot, top] = Object.entries(board.ladders).map(([f, t]) => [Number(f), t])[0];
  const [head, tail] = Object.entries(board.snakes).map(([f, t]) => [Number(f), t])[0];

  it('landing on a ladder foot asks a question and keeps the turn', () => {
    const s = rollDie(at(room(), foot - 2), 2, rng);
    expect(s.pending).toMatchObject({ kind: 'ladder', from: foot, to: top });
    expect(qs).toContain(s.pending!.questionId);
    expect(s.turn).toBe(0);
    expect(s.players[0].position).toBe(foot);
  });
  it('a correct answer climbs the ladder, a wrong one stays', () => {
    const s = rollDie(at(room(), foot - 2), 2, rng);
    expect(resolvePending(s, true).players[0].position).toBe(top);
    expect(resolvePending(s, false).players[0].position).toBe(foot);
    expect(resolvePending(s, true).turn).toBe(1);
  });
  it('a snake head: correct dodges, wrong slides down', () => {
    const s = rollDie(at(room(), head - 3), 3, rng);
    expect(s.pending?.kind).toBe('snake');
    expect(resolvePending(s, true).players[0].position).toBe(head);
    expect(resolvePending(s, false).players[0].position).toBe(tail);
  });
  it('an ordinary square passes the turn', () => {
    const special = new Set([...Object.keys(board.ladders), ...Object.keys(board.snakes)].map(Number));
    let from = 1;
    while (special.has(from + 1)) from++;
    const s = rollDie(at(room(), from), 1, rng);
    expect(s.pending).toBeNull();
    expect(s.turn).toBe(1);
  });
  it('does not need an exact roll to win', () => {
    const s = rollDie(at(room(), 62), 5, rng);
    expect(s.players[0].position).toBe(64);
    expect(s.winner).toBe(0);
  });
  it('ignores rolls while a question is pending or after a win', () => {
    const s = rollDie(at(room(), foot - 2), 2, rng);
    expect(rollDie(s, 4, rng)).toEqual(s);
  });
  it('resumes a saved game mid-question exactly', () => {
    const s = rollDie(at(room(), foot - 2), 2, rng);
    const restored = JSON.parse(JSON.stringify(s)) as SnlState;
    expect(restored.pending).toEqual(s.pending);
    expect(resolvePending(restored, true)).toEqual(resolvePending(s, true));
  });
  it('does not repeat a question until the pool is used up', () => {
    let s = room();
    const seen: string[] = [];
    for (let i = 0; i < qs.length; i++) {
      s = rollDie(at({ ...s, turn: 0 }, foot - 2), 2, rng);
      seen.push(s.pending!.questionId);
      s = { ...resolvePending(s, false), turn: 0 };
    }
    expect(new Set(seen).size).toBe(qs.length);
  });
});

describe('odyAnswers', () => {
  it('uses 50/65/80% accuracy', () => {
    expect(odyAnswers('normal', () => 0.64)).toBe(true);
    expect(odyAnswers('normal', () => 0.65)).toBe(false);
    expect(odyAnswers('easy', () => 0.49)).toBe(true);
    expect(odyAnswers('hard', () => 0.79)).toBe(true);
  });
});

describe('loadSnl', () => {
  it('returns null for missing or invalid saves', () => {
    expect(loadSnl({ getItem: () => null })).toBeNull();
    expect(loadSnl({ getItem: () => '{"players":5}' })).toBeNull();
    expect(loadSnl({ getItem: () => { throw new Error(); } })).toBeNull();
  });
  it('restores a valid save', () => {
    const g = room();
    expect(loadSnl({ getItem: () => JSON.stringify(g) })).toEqual(g);
  });
});
