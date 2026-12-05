/**
 * Live multiplayer contract shared by the browser and the Worker's GameRoom Durable Object.
 *
 * One room = one Durable Object, addressed by a 6-character code. The room is the source of
 * truth: it keeps the answer key, the timers, the turn order and the scores, and pushes a
 * full `RoomView` to every player after each change. Clients only send intents (ClientMsg).
 */

export type RoomKind = 'duel' | 'battle' | 'snl';
export type RoomVisibility = 'public' | 'private';

/** No 0/O/1/I so codes are easy to read out loud. */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;

export const MAX_PLAYERS: Record<RoomKind, number> = { duel: 2, battle: 30, snl: 4 };
export const MIN_PLAYERS = 2;

export const ROOM_KIND_LABELS: Record<RoomKind, string> = {
  duel: '1v1 Battle',
  battle: 'Quiz Battle',
  snl: 'Snakes & Ladders',
};

/** Quiz rooms (duel / battle). */
export const QUESTION_COUNTS = [5, 10, 15, 20] as const;
export const QUESTION_SECONDS = [10, 20, 30] as const;
export const DEFAULT_QUESTION_COUNT = 10;
export const DEFAULT_QUESTION_SECONDS = 20;
/** Pause on the answer reveal between questions. */
export const REVEAL_MS = 6000;
/** Extra time for the question to reach and render on every phone. */
export const QUESTION_GRACE_MS = 1500;
/** Points: a correct answer earns BASE plus up to SPEED for answering early. */
export const POINTS_BASE = 600;
export const POINTS_SPEED = 400;

/** Snakes & Ladders: seconds to roll / to answer before the room acts for the player. */
export const SNL_ROLL_MS = 30_000;
export const SNL_ANSWER_MS = 45_000;
/** Shorter limits when the player whose turn it is has dropped. */
export const SNL_AWAY_MS = 10_000;
/** Most questions the host may send as the Snakes & Ladders draw pile. */
export const SNL_MAX_POOL = 300;

export interface RoomSettings {
  /** Shown in the public room list, e.g. "FAR · Theory". Max 60 chars. */
  label: string;
  /** Question pool: subject codes (the host's whole track for "All subjects"), type and optional topic. */
  subjects: string[];
  type: 'all' | 'theory' | 'problem';
  topic: string | null;
  /** Quiz rooms only. */
  count: number;
  /** Quiz rooms only: seconds per question. */
  seconds: number;
}

export interface CreateRoomBody {
  kind: RoomKind;
  visibility: RoomVisibility;
  settings: RoomSettings;
}
export interface CreateRoomResponse {
  code: string;
}

/** One open public room in the lobby list (GET /api/mp/rooms). */
export interface PublicRoomSummary {
  code: string;
  kind: RoomKind;
  hostName: string;
  label: string;
  players: number;
  maxPlayers: number;
  createdAt: number;
}
export interface PublicRoomsResponse {
  rooms: PublicRoomSummary[];
}

export interface MpPlayer {
  id: string;
  name: string;
  connected: boolean;
  score: number;
  /** Quiz rooms: correct answers in a row. */
  streak: number;
  /** Quiz rooms: total correct answers. */
  correct: number;
}

export interface AnswerResult {
  /** Original option index (0-3), or null if the time ran out. */
  choice: number | null;
  correct: boolean;
  points: number;
}

export interface QuizRound {
  questionId: string;
  /** Correct original option index. */
  answer: number;
  results: Record<string, AnswerResult>;
}

interface BaseView {
  code: string;
  visibility: RoomVisibility;
  hostId: string;
  players: MpPlayer[];
  maxPlayers: number;
  settings: RoomSettings;
  /** Server clock (epoch ms) when this view was sent; use it to correct `deadline` for clock skew. */
  now: number;
}

export interface QuizView extends BaseView {
  kind: 'duel' | 'battle';
  phase: 'lobby' | 'question' | 'reveal' | 'ended';
  /** Current question number, 0-based. */
  index: number;
  total: number;
  questionId: string | null;
  /** Server epoch ms when the current question or reveal ends. */
  deadline: number | null;
  /** Player ids who already answered the current question (not what they chose). */
  answered: string[];
  /** Finished questions, newest last. The last one is the current reveal during 'reveal'. */
  rounds: QuizRound[];
}

export interface SnlSeat {
  id: string;
  name: string;
  color: string;
  position: number;
}

export interface SnlEvent {
  by: string;
  roll: number | null;
  /** Set when the move ended on a ladder or snake question. */
  kind?: 'ladder' | 'snake';
  questionId?: string;
  choice?: number | null;
  correct?: boolean;
  from: number;
  to: number;
}

export interface SnlView extends BaseView {
  kind: 'snl';
  phase: 'lobby' | 'playing' | 'ended';
  boardId: string | null;
  /** Turn order; positions on a 64-square board. */
  seats: SnlSeat[];
  /** Index into seats. */
  turn: number;
  lastRoll: number | null;
  /** The ladder/snake question waiting for the current player. */
  pending: null | { kind: 'ladder' | 'snake'; from: number; to: number; questionId: string };
  winner: string | null;
  /** When the room will roll / answer for the current player. */
  deadline: number | null;
  /** Every move, oldest first (answered questions double as the review list). */
  log: SnlEvent[];
}

export type RoomView = QuizView | SnlView;

/** Browser -> room. */
export type ClientMsg =
  /** Host only, in the lobby. Quiz: exactly settings.count questions. SNL: the draw pile. */
  | { t: 'start'; questions: { id: string; answer: number }[] }
  /** Quiz: answer the current question (original option index). */
  | { t: 'answer'; index: number; choice: number }
  /** SNL: roll the die on your turn. */
  | { t: 'roll' }
  /** SNL: answer the pending ladder/snake question. */
  | { t: 'snlAnswer'; choice: number }
  /** Host only, after the game ended: back to the lobby with scores reset. */
  | { t: 'rematch' }
  /** Host only, in the lobby. */
  | { t: 'kick'; userId: string }
  /** Leave for good (removes you in the lobby). */
  | { t: 'leave' };

/** Room -> browser. Send the text "ping" to get "pong" (keep-alive). */
export type ServerMsg =
  | { t: 'state'; view: RoomView; you: string }
  | { t: 'error'; message: string; fatal?: boolean };

export const wsPath = (code: string) => `/api/mp/rooms/${code}/ws`;
