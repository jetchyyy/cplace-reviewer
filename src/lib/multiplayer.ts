import { api } from './api';
import { shuffleArray } from './utils';
import { getPool } from '../data/questionBank';
import { SUBJECT_CODES, type SubjectCode } from '../types';
import type { CreateRoomBody, CreateRoomResponse, PublicRoomsResponse, RoomKind, RoomSettings } from '../shared/multiplayer';

export function createRoom(body: CreateRoomBody): Promise<CreateRoomResponse> {
  return api<CreateRoomResponse>('/api/mp/rooms', { body });
}

export function listPublicRooms(kind?: RoomKind): Promise<PublicRoomsResponse> {
  return api<PublicRoomsResponse>(`/api/mp/rooms${kind ? `?kind=${kind}` : ''}`);
}

/** Link a friend can open to join (they log in first if needed). */
export const roomLink = (code: string) => `${window.location.origin}/play/live/${code}`;

/** Typed or pasted code (or a whole invite link) -> "ABC123", or null. */
export function parseRoomCode(input: string): string | null {
  const m = input.toUpperCase().match(/([A-HJ-NP-Z2-9]{6})\s*\/?\s*$/);
  return m ? m[1] : null;
}

/**
 * The host picks the questions when starting (the room keeps the answer key from then on).
 * Quiz rooms: `count` random questions. Snakes & Ladders: a draw pile of up to SNL_MAX_POOL.
 */
export function pickRoomQuestions(settings: RoomSettings, count: number): { id: string; answer: number }[] {
  const subjects = settings.subjects.filter((c): c is SubjectCode => (SUBJECT_CODES as string[]).includes(c));
  const pool = subjects.flatMap((s) => getPool(s, settings.type, settings.topic));
  return shuffleArray(pool).slice(0, count).map((q) => ({ id: q.id, answer: q.answer }));
}
