import { createDeck, drawCard, type Deck } from './deck';
import { seededRandom } from './random';

export const BOARD_SIZE = 64;
export const SNL_SAVE_KEY = 'cpa-snl-save';

export interface SnlBoard {
  id: string;
  ladders: Record<number, number>;
  snakes: Record<number, number>;
}

export const BOARDS: SnlBoard[] = [
  { id: 'harbor', ladders: { 3: 22, 8: 26, 20: 41, 28: 50, 36: 55 }, snakes: { 62: 19, 47: 30, 33: 11, 57: 40, 44: 24 } },
  { id: 'summit', ladders: { 4: 25, 13: 31, 23: 45, 35: 53, 42: 60 }, snakes: { 63: 37, 49: 27, 38: 16, 29: 9, 56: 34 } },
  { id: 'voyage', ladders: { 2: 18, 11: 33, 24: 43, 39: 58, 46: 61 }, snakes: { 59: 36, 51: 28, 40: 21, 32: 14, 54: 44 } },
];

export type OdyLevel = 'easy' | 'normal' | 'hard';
export const ODY_ACCURACY: Record<OdyLevel, number> = { easy: 0.5, normal: 0.65, hard: 0.8 };
export const PLAYER_COLORS = ['#FF6F07', '#152839', '#3D5574', '#B8470A'];

export interface SnlPlayer {
  name: string;
  color: string;
  position: number;
  isOdy: boolean;
}

export interface SnlState {
  boardId: string;
  players: SnlPlayer[];
  turn: number;
  pending: null | { kind: 'ladder' | 'snake'; from: number; to: number; questionId: string };
  lastRoll: number | null;
  winner: number | null;
  deck: Deck<{ id: string }>;
  mode: 'ody' | 'room';
  odyLevel: OdyLevel;
}

export const boardById = (id: string) => BOARDS.find((b) => b.id === id) ?? BOARDS[0];

export function createGame(opts: {
  mode: 'ody' | 'room';
  names: string[];
  odyLevel?: OdyLevel;
  boardId?: string;
  questionIds: string[];
  seed: string;
}): SnlState {
  const names = opts.names.map((n) => n.trim()).filter(Boolean);
  if (opts.mode === 'room' && (names.length < 2 || names.length > 4)) throw new Error('Same-room games need 2 to 4 players');
  if (opts.mode === 'ody' && names.length < 1) throw new Error('A player name is required');

  const humans = opts.mode === 'ody' ? names.slice(0, 1) : names;
  const players: SnlPlayer[] = humans.map((name, i) => ({ name, color: PLAYER_COLORS[i], position: 1, isOdy: false }));
  if (opts.mode === 'ody') players.push({ name: 'Ody', color: '#F9F8F3', position: 1, isOdy: true });

  const rng = seededRandom(`snl:${opts.seed}`);
  const boardId = opts.boardId ?? BOARDS[Math.floor(rng() * BOARDS.length)].id;
  return {
    boardId,
    players,
    turn: 0,
    pending: null,
    lastRoll: null,
    winner: null,
    deck: createDeck(opts.questionIds.map((id) => ({ id })), rng),
    mode: opts.mode,
    odyLevel: opts.odyLevel ?? 'normal',
  };
}

const nextTurn = (s: SnlState): SnlState => ({ ...s, turn: (s.turn + 1) % s.players.length });

function movePlayer(s: SnlState, position: number): SnlState {
  const players = s.players.map((p, i) => (i === s.turn ? { ...p, position } : p));
  return { ...s, players, winner: position >= BOARD_SIZE ? s.turn : s.winner };
}

/** Applies a die roll (1-6) for the current player. A ladder foot or snake head opens a question. */
export function rollDie(state: SnlState, roll: number, rng: () => number): SnlState {
  if (state.pending || state.winner !== null) return state;
  const board = boardById(state.boardId);
  const target = Math.min(BOARD_SIZE, state.players[state.turn].position + roll);
  let s = movePlayer({ ...state, lastRoll: roll }, target);
  if (s.winner !== null) return s;

  const ladderTop = board.ladders[target];
  const snakeTail = board.snakes[target];
  if (ladderTop === undefined && snakeTail === undefined) return nextTurn(s);

  const kind = ladderTop !== undefined ? 'ladder' : 'snake';
  const to = ladderTop ?? snakeTail;
  const { card, deck } = drawCard(s.deck, rng);
  if (!card) {
    // no questions available: classic rules apply
    s = movePlayer(s, to);
    return s.winner !== null ? s : nextTurn(s);
  }
  return { ...s, deck, pending: { kind, from: target, to, questionId: card.id } };
}

/** Ladder: correct climbs. Snake: correct dodges, wrong slides. Then the turn passes. */
export function resolvePending(state: SnlState, correct: boolean): SnlState {
  if (!state.pending) return state;
  const { kind, to } = state.pending;
  let s: SnlState = { ...state, pending: null };
  if ((kind === 'ladder' && correct) || (kind === 'snake' && !correct)) s = movePlayer(s, to);
  return s.winner !== null ? s : nextTurn(s);
}

export function odyAnswers(level: OdyLevel, rng: () => number): boolean {
  return rng() < ODY_ACCURACY[level];
}

function isState(v: unknown): v is SnlState {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as SnlState;
  return (
    typeof s.boardId === 'string' && Array.isArray(s.players) && s.players.length >= 2
    && s.players.every((p) => typeof p.name === 'string' && typeof p.position === 'number')
    && typeof s.turn === 'number' && s.turn >= 0 && s.turn < s.players.length
    && typeof s.deck === 'object' && s.deck !== null && Array.isArray(s.deck.items) && Array.isArray(s.deck.queue)
  );
}

export function loadSnl(storage: { getItem(key: string): string | null }): SnlState | null {
  try {
    const raw = storage.getItem(SNL_SAVE_KEY);
    const v = raw ? JSON.parse(raw) : null;
    return isState(v) ? v : null;
  } catch {
    return null;
  }
}

export function saveSnl(storage: { setItem(key: string, value: string): void }, s: SnlState): void {
  try {
    storage.setItem(SNL_SAVE_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function clearSnl(storage: { removeItem(key: string): void }): void {
  try {
    storage.removeItem(SNL_SAVE_KEY);
  } catch {
    // ignore
  }
}
