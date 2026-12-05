import { describe, expect, it } from 'vitest';
import { cleanSettings, createRoom, handle, join, leave, RoomError, settle, tick, toView, type RoomState } from './mpRoom';
import { POINTS_BASE, QUESTION_GRACE_MS, REVEAL_MS, type QuizView, type SnlView } from './multiplayer';
import { seededRandom } from '../game/random';

const T0 = 1_000_000;
const both = new Set(['a', 'b']);
const qs = [
  { id: 'far-1', answer: 0 },
  { id: 'far-2', answer: 1 },
];

function quizRoom(kind: 'duel' | 'battle' = 'duel'): RoomState {
  const r = createRoom({ code: 'ABCDEF', kind, visibility: 'public', hostId: 'a', hostName: 'Ana', settings: { label: 'FAR', subjects: ['FAR'], type: 'all', topic: null, count: 2, seconds: 10 }, now: T0 });
  return join(r, 'b', 'Ben');
}

describe('quiz rooms', () => {
  it('only the host starts, and needs two connected players', () => {
    const r = quizRoom();
    expect(() => handle(r, 'b', { t: 'start', questions: qs }, T0, both, Math.random)).toThrow(RoomError);
    expect(() => handle(r, 'a', { t: 'start', questions: qs }, T0, new Set(['a']), Math.random)).toThrow(/one more player/);
    const s = handle(r, 'a', { t: 'start', questions: qs }, T0, both, Math.random);
    expect(s.phase).toBe('question');
    expect(s.deadline).toBe(T0 + 10_000 + QUESTION_GRACE_MS);
  });

  it('a duel holds two players and rejects late joiners', () => {
    expect(() => join(quizRoom(), 'c', 'Cy')).toThrow(/full/);
    const s = handle(quizRoom('battle'), 'a', { t: 'start', questions: qs }, T0, both, Math.random);
    expect(() => join(s, 'c', 'Cy')).toThrow(/started/);
    expect(join(s, 'b', 'Ben')).toBe(s); // rejoin is fine
  });

  it('scores speed, reveals when everyone answered, never leaks the key early', () => {
    let s = handle(quizRoom(), 'a', { t: 'start', questions: qs }, T0, both, Math.random);
    s = handle(s, 'a', { t: 'answer', index: 0, choice: 0 }, T0, both, Math.random);
    const v = toView(s, both, T0) as QuizView;
    expect(v.answered).toEqual(['a']);
    expect(JSON.stringify(v)).not.toContain('"answer":0');
    expect(s.players[0].score).toBe(POINTS_BASE + 400);
    s = handle(s, 'b', { t: 'answer', index: 0, choice: 3 }, T0 + 5000, both, Math.random);
    expect(s.phase).toBe('reveal');
    expect(s.rounds[0].results.b).toEqual({ choice: 3, correct: false, points: 0 });
    s = tick(s, T0 + 5000 + REVEAL_MS, both, Math.random);
    expect(s.phase).toBe('question');
    expect(s.index).toBe(1);
  });

  it('time running out counts as wrong and the game ends after the last reveal', () => {
    let s = handle(quizRoom(), 'a', { t: 'start', questions: qs }, T0, both, Math.random);
    s = tick(s, s.deadline!, both, Math.random);
    expect(s.rounds[0].results.a.choice).toBeNull();
    s = tick(s, s.deadline!, both, Math.random); // q2
    s = tick(s, s.deadline!, both, Math.random); // reveal q2
    s = tick(s, s.deadline!, both, Math.random);
    expect(s.phase).toBe('ended');
    const back = handle(s, 'a', { t: 'rematch' }, T0, both, Math.random);
    expect(back.phase).toBe('lobby');
    expect(back.players.every((p) => p.score === 0)).toBe(true);
  });

  it('a player dropping mid-question does not stall the round', () => {
    let s = handle(quizRoom(), 'a', { t: 'start', questions: qs }, T0, both, Math.random);
    s = handle(s, 'a', { t: 'answer', index: 0, choice: 0 }, T0, both, Math.random);
    s = settle(s, T0, new Set(['a']));
    expect(s.phase).toBe('reveal');
  });

  it('lobby leave hands over host', () => {
    const s = leave(quizRoom(), 'a');
    expect(s.hostId).toBe('b');
    expect(s.players.map((p) => p.id)).toEqual(['b']);
  });
});

describe('snakes & ladders rooms', () => {
  const pool = Array.from({ length: 20 }, (_, i) => ({ id: `far-${i}`, answer: 2 }));
  const snlRoom = () => join(createRoom({ code: 'ABCDEF', kind: 'snl', visibility: 'private', hostId: 'a', hostName: 'Ana', settings: { label: 'x', subjects: ['FAR'], type: 'all', topic: null, count: 0, seconds: 0 }, now: T0 }), 'b', 'Ben');

  it('enforces turns and plays to a winner with server-side answers', () => {
    const rng = seededRandom('test');
    let s = handle(snlRoom(), 'a', { t: 'start', questions: pool }, T0, both, rng);
    expect(s.phase).toBe('playing');
    expect(() => handle(s, 'b', { t: 'roll' }, T0, both, rng)).toThrow(/not your turn/);
    let guard = 0;
    while (s.phase === 'playing' && guard++ < 2000) {
      const current = s.order[s.snl!.turn];
      s = s.snl!.pending
        ? handle(s, current, { t: 'snlAnswer', choice: 2 }, T0, both, rng)
        : handle(s, current, { t: 'roll' }, T0, both, rng);
    }
    expect(s.phase).toBe('ended');
    const v = toView(s, both, T0) as SnlView;
    expect(v.winner).not.toBeNull();
    expect(v.log.filter((e) => e.questionId).every((e) => e.correct)).toBe(true);
  });

  it('auto-plays for a player whose clock ran out', () => {
    let s = handle(snlRoom(), 'a', { t: 'start', questions: pool }, T0, both, seededRandom('x'));
    s = tick(s, s.deadline!, both, seededRandom('y'));
    expect(s.log).toHaveLength(1);
    expect(s.log[0].by).toBe('a');
  });
});

describe('cleanSettings', () => {
  it('keeps valid pools and drops junk', () => {
    expect(cleanSettings('battle', { label: '  FAR  ', subjects: ['FAR', 'XX'], type: 'theory', topic: 'Leases', count: 15, seconds: 30 })).toEqual(
      { label: 'FAR', subjects: ['FAR'], type: 'theory', topic: 'Leases', count: 15, seconds: 30 },
    );
    const s = cleanSettings('snl', { subjects: ['FAR', 'TAX'], topic: 'x', count: 999 } as never);
    expect(s).toMatchObject({ subjects: ['FAR', 'TAX'], topic: null, type: 'all', count: 0, label: 'All subjects' });
  });
});
