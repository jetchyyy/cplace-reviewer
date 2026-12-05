/**
 * Pure rules for a live room (quiz duel/battle and Snakes & Ladders). No I/O: the Worker's
 * GameRoom Durable Object stores a RoomState, feeds it player intents and timer ticks, and
 * broadcasts `toView()` after every change. Kept here so it can be unit-tested.
 */
import { createGame, PLAYER_COLORS, resolvePending, rollDie, type SnlState } from '../game/snakesLadders';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  POINTS_BASE,
  POINTS_SPEED,
  QUESTION_COUNTS,
  QUESTION_GRACE_MS,
  QUESTION_SECONDS,
  REVEAL_MS,
  SNL_ANSWER_MS,
  SNL_AWAY_MS,
  SNL_MAX_POOL,
  SNL_ROLL_MS,
  type AnswerResult,
  type ClientMsg,
  type QuizRound,
  type RoomKind,
  type RoomSettings,
  type RoomView,
  type RoomVisibility,
  type SnlEvent,
} from './multiplayer';

import { SUBJECT_CODES } from '../types';

const QUESTION_ID_RE = /^[a-z]{2,4}-[0-9a-z-]{1,40}$/;

interface PlayerState {
  id: string;
  name: string;
  score: number;
  streak: number;
  correct: number;
}

export interface RoomState {
  code: string;
  kind: RoomKind;
  visibility: RoomVisibility;
  hostId: string;
  settings: RoomSettings;
  createdAt: number;
  players: PlayerState[];
  phase: 'lobby' | 'question' | 'reveal' | 'playing' | 'ended';
  deadline: number | null;
  // quiz
  questions: { id: string; answer: number }[];
  index: number;
  answers: Record<string, AnswerResult>;
  rounds: QuizRound[];
  // snakes & ladders
  snl: SnlState | null;
  order: string[];
  key: Record<string, number>;
  log: SnlEvent[];
}

export class RoomError extends Error {}

const isQuiz = (s: RoomState) => s.kind !== 'snl';

export function cleanSettings(kind: RoomKind, raw: Partial<RoomSettings> | undefined): RoomSettings {
  const label = String(raw?.label ?? '').replace(/\s+/g, ' ').trim().slice(0, 60) || 'All subjects';
  const count = (QUESTION_COUNTS as readonly number[]).includes(Number(raw?.count)) ? Number(raw?.count) : 10;
  const seconds = (QUESTION_SECONDS as readonly number[]).includes(Number(raw?.seconds)) ? Number(raw?.seconds) : 20;
  const subjects = Array.isArray(raw?.subjects) ? [...new Set(raw.subjects.filter((c) => (SUBJECT_CODES as string[]).includes(c)))] : [];
  const type = raw?.type === 'theory' || raw?.type === 'problem' ? raw.type : 'all';
  const topic = typeof raw?.topic === 'string' && raw.topic.trim() ? raw.topic.trim().slice(0, 120) : null;
  const pool = { subjects: subjects.length ? subjects : ['FAR'], type, topic: subjects.length === 1 ? topic : null } as const;
  return kind === 'snl' ? { label, ...pool, count: 0, seconds: 0 } : { label, ...pool, count, seconds };
}

export function createRoom(o: { code: string; kind: RoomKind; visibility: RoomVisibility; hostId: string; hostName: string; settings: RoomSettings; now: number }): RoomState {
  return {
    code: o.code,
    kind: o.kind,
    visibility: o.visibility,
    hostId: o.hostId,
    settings: o.settings,
    createdAt: o.now,
    players: [{ id: o.hostId, name: o.hostName, score: 0, streak: 0, correct: 0 }],
    phase: 'lobby',
    deadline: null,
    questions: [],
    index: 0,
    answers: {},
    rounds: [],
    snl: null,
    order: [],
    key: {},
    log: [],
  };
}

/** Adds a player, or lets a player back in. Throws RoomError when they can't join. */
export function join(s: RoomState, id: string, name: string): RoomState {
  if (s.players.some((p) => p.id === id)) return s;
  if (s.phase !== 'lobby') throw new RoomError('This game has already started.');
  if (s.players.length >= MAX_PLAYERS[s.kind]) throw new RoomError('This room is full.');
  const players = [...s.players, { id, name, score: 0, streak: 0, correct: 0 }];
  return { ...s, players, hostId: s.players.length === 0 ? id : s.hostId };
}

/** Removes a player from the lobby (games in progress keep their seat). Hands over host. */
export function leave(s: RoomState, id: string): RoomState {
  if (s.phase !== 'lobby' && s.phase !== 'ended') return s;
  const players = s.players.filter((p) => p.id !== id);
  const hostId = s.hostId === id ? (players[0]?.id ?? s.hostId) : s.hostId;
  return { ...s, players, hostId };
}

export function handle(s: RoomState, by: string, msg: ClientMsg, now: number, connected: Set<string>, rng: () => number): RoomState {
  if (!s.players.some((p) => p.id === by)) throw new RoomError('You are not in this room.');
  switch (msg.t) {
    case 'start':
      return start(s, by, msg.questions, now, connected, rng);
    case 'answer':
      return answer(s, by, msg.index, msg.choice, now, connected);
    case 'roll':
      return snlRoll(s, by, now, connected, rng);
    case 'snlAnswer':
      return snlAnswer(s, by, msg.choice, now, connected);
    case 'rematch':
      if (by !== s.hostId) throw new RoomError('Only the host can start a rematch.');
      if (s.phase !== 'ended') throw new RoomError('The game is still going.');
      return {
        ...s,
        phase: 'lobby',
        deadline: null,
        players: s.players.filter((p) => connected.has(p.id)).map((p) => ({ ...p, score: 0, streak: 0, correct: 0 })),
        questions: [],
        index: 0,
        answers: {},
        rounds: [],
        snl: null,
        order: [],
        key: {},
        log: [],
      };
    case 'kick':
      if (by !== s.hostId) throw new RoomError('Only the host can remove players.');
      if (s.phase !== 'lobby') throw new RoomError('You can only remove players in the lobby.');
      if (msg.userId === by) throw new RoomError("You can't remove yourself.");
      return { ...s, players: s.players.filter((p) => p.id !== msg.userId) };
    case 'leave':
      return leave(s, by);
    default:
      throw new RoomError('Unknown action.');
  }
}

/** Applies any timer that has run out. Safe to call at any time. */
export function tick(s: RoomState, now: number, connected: Set<string>, rng: () => number): RoomState {
  if (s.deadline === null || now < s.deadline) return s;
  if (s.phase === 'question') return reveal(s, now);
  if (s.phase === 'reveal') {
    if (s.index + 1 >= s.questions.length) return { ...s, phase: 'ended', deadline: null };
    return { ...s, phase: 'question', index: s.index + 1, answers: {}, deadline: now + s.settings.seconds * 1000 + QUESTION_GRACE_MS };
  }
  if (s.phase === 'playing' && s.snl) {
    const current = s.order[s.snl.turn];
    return s.snl.pending ? snlAnswer(s, current, null, now, connected) : snlRoll(s, current, now, connected, rng);
  }
  return s;
}

/** Re-checks "has everyone answered?" after someone drops mid-question. */
export function settle(s: RoomState, now: number, connected: Set<string>): RoomState {
  if (s.phase === 'question' && everyoneAnswered(s, connected)) return reveal(s, now);
  if (s.phase === 'playing' && s.snl && s.deadline !== null) {
    // A player whose turn it is dropped: shorten their clock.
    const current = s.order[s.snl.turn];
    if (!connected.has(current)) return { ...s, deadline: Math.min(s.deadline, now + SNL_AWAY_MS) };
  }
  return s;
}

// ---------------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------------

function cleanQuestions(raw: unknown, max: number): { id: string; answer: number }[] {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > max) throw new RoomError('Pick some questions first.');
  const seen = new Set<string>();
  return raw.map((q) => {
    const id = String((q as { id?: unknown })?.id ?? '');
    const answer = Number((q as { answer?: unknown })?.answer);
    if (!QUESTION_ID_RE.test(id) || !Number.isInteger(answer) || answer < 0 || answer > 3 || seen.has(id)) throw new RoomError('Invalid question list.');
    seen.add(id);
    return { id, answer };
  });
}

function start(s: RoomState, by: string, raw: unknown, now: number, connected: Set<string>, rng: () => number): RoomState {
  if (by !== s.hostId) throw new RoomError('Only the host can start the game.');
  if (s.phase !== 'lobby') throw new RoomError('The game has already started.');
  const players = s.players.filter((p) => connected.has(p.id));
  if (players.length < MIN_PLAYERS) throw new RoomError('Wait for at least one more player.');

  if (isQuiz(s)) {
    const questions = cleanQuestions(raw, s.settings.count);
    return { ...s, players, phase: 'question', questions, index: 0, answers: {}, rounds: [], deadline: now + s.settings.seconds * 1000 + QUESTION_GRACE_MS };
  }

  const pool = cleanQuestions(raw, SNL_MAX_POOL);
  const snl = createGame({ mode: 'room', names: players.map((p) => p.name), questionIds: pool.map((q) => q.id), seed: String(Math.floor(rng() * 1e9)) });
  const next: RoomState = {
    ...s,
    players,
    phase: 'playing',
    snl,
    order: players.map((p) => p.id),
    key: Object.fromEntries(pool.map((q) => [q.id, q.answer])),
    log: [],
  };
  return { ...next, deadline: snlDeadline(next, now, connected) };
}

const everyoneAnswered = (s: RoomState, connected: Set<string>) =>
  s.players.filter((p) => connected.has(p.id)).every((p) => s.answers[p.id]);

function answer(s: RoomState, by: string, index: number, choice: number, now: number, connected: Set<string>): RoomState {
  if (s.phase !== 'question' || index !== s.index) throw new RoomError('That question has closed.');
  if (s.answers[by]) return s;
  if (s.deadline !== null && now > s.deadline) throw new RoomError("Time's up.");
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) throw new RoomError('Invalid answer.');
  const q = s.questions[s.index];
  const correct = choice === q.answer;
  const total = s.settings.seconds * 1000;
  const left = Math.max(0, Math.min(total, (s.deadline ?? now) - QUESTION_GRACE_MS - now));
  const points = correct ? POINTS_BASE + Math.round((POINTS_SPEED * left) / total) : 0;
  const players = s.players.map((p) =>
    p.id === by ? { ...p, score: p.score + points, streak: correct ? p.streak + 1 : 0, correct: p.correct + (correct ? 1 : 0) } : p,
  );
  const next = { ...s, players, answers: { ...s.answers, [by]: { choice, correct, points } } };
  return everyoneAnswered(next, connected) ? reveal(next, now) : next;
}

function reveal(s: RoomState, now: number): RoomState {
  const q = s.questions[s.index];
  const results: Record<string, AnswerResult> = {};
  for (const p of s.players) results[p.id] = s.answers[p.id] ?? { choice: null, correct: false, points: 0 };
  const players = s.players.map((p) => (s.answers[p.id] ? p : { ...p, streak: 0 }));
  return { ...s, players, phase: 'reveal', rounds: [...s.rounds, { questionId: q.id, answer: q.answer, results }], deadline: now + REVEAL_MS };
}

// ---------------------------------------------------------------------------
// Snakes & Ladders
// ---------------------------------------------------------------------------

function snlDeadline(s: RoomState, now: number, connected: Set<string>): number | null {
  if (!s.snl || s.snl.winner !== null) return null;
  if (!connected.has(s.order[s.snl.turn])) return now + SNL_AWAY_MS;
  return now + (s.snl.pending ? SNL_ANSWER_MS : SNL_ROLL_MS);
}

function snlTurnCheck(s: RoomState, by: string) {
  if (s.phase !== 'playing' || !s.snl) throw new RoomError('The game is not running.');
  if (s.order[s.snl.turn] !== by) throw new RoomError("It's not your turn.");
}

function snlRoll(s: RoomState, by: string, now: number, connected: Set<string>, rng: () => number): RoomState {
  snlTurnCheck(s, by);
  const game = s.snl!;
  if (game.pending) throw new RoomError('Answer the question first.');
  const roll = 1 + Math.floor(rng() * 6);
  const turn = game.turn;
  const from = game.players[turn].position;
  const after = rollDie(game, roll, rng);
  const event: SnlEvent = { by, roll, from, to: after.players[turn].position };
  return finishSnlMove({ ...s, snl: after, log: [...s.log, event] }, now, connected);
}

function snlAnswer(s: RoomState, by: string, choice: number | null, now: number, connected: Set<string>): RoomState {
  snlTurnCheck(s, by);
  const game = s.snl!;
  if (!game.pending) throw new RoomError('There is no question to answer.');
  if (choice !== null && (!Number.isInteger(choice) || choice < 0 || choice > 3)) throw new RoomError('Invalid answer.');
  const { kind, questionId, from } = game.pending;
  const correct = choice !== null && s.key[questionId] === choice;
  const turn = game.turn;
  const after = resolvePending(game, correct);
  const event: SnlEvent = { by, roll: null, kind, questionId, choice, correct, from, to: after.players[turn].position };
  return finishSnlMove({ ...s, snl: after, log: [...s.log, event] }, now, connected);
}

function finishSnlMove(s: RoomState, now: number, connected: Set<string>): RoomState {
  const game = s.snl!;
  if (game.winner !== null) {
    const winnerId = s.order[game.winner];
    const players = s.players.map((p) => (p.id === winnerId ? { ...p, score: p.score + 1 } : p));
    return { ...s, players, phase: 'ended', deadline: null };
  }
  return { ...s, deadline: snlDeadline(s, now, connected) };
}

// ---------------------------------------------------------------------------
// View
// ---------------------------------------------------------------------------

export function toView(s: RoomState, connected: Set<string>, now: number): RoomView {
  const base = {
    code: s.code,
    visibility: s.visibility,
    hostId: s.hostId,
    players: s.players.map((p) => ({ ...p, connected: connected.has(p.id) })),
    maxPlayers: MAX_PLAYERS[s.kind],
    settings: s.settings,
    now,
  };
  if (s.kind === 'snl') {
    const g = s.snl;
    return {
      ...base,
      kind: 'snl',
      phase: s.phase === 'playing' || s.phase === 'ended' ? s.phase : 'lobby',
      boardId: g?.boardId ?? null,
      seats: g ? g.players.map((p, i) => ({ id: s.order[i], name: p.name, color: p.color ?? PLAYER_COLORS[i], position: p.position })) : [],
      turn: g?.turn ?? 0,
      lastRoll: g?.lastRoll ?? null,
      pending: g?.pending ?? null,
      winner: g && g.winner !== null ? s.order[g.winner] : null,
      deadline: s.deadline,
      log: s.log,
    };
  }
  const phase = s.phase === 'question' || s.phase === 'reveal' || s.phase === 'ended' ? s.phase : 'lobby';
  return {
    ...base,
    kind: s.kind,
    phase,
    index: s.index,
    total: s.phase === 'lobby' ? s.settings.count : s.questions.length,
    questionId: phase === 'question' || phase === 'reveal' ? s.questions[s.index]?.id ?? null : null,
    deadline: s.deadline,
    answered: Object.keys(s.answers),
    rounds: s.rounds,
  };
}
