import { getPool } from '../data/questionBank';
import { dateKey, seededRandom, shuffleWith } from '../game/random';
import type { TrackId } from './tracks';
import type { Question, SubjectCode } from '../types';

export const DAILY_CHALLENGE_COUNT = 10;
const STORAGE_KEY = 'cpa-daily-challenge';

export interface DailyChallengeRecord {
  date: string;
  score: number;
  total: number;
}

/** Deterministically pick today's Daily Challenge questions for a track. */
export function getDailyChallengeQuestions(
  trackId: TrackId,
  subjects: SubjectCode[],
  today: string = dateKey(),
): Question[] {
  const rng = seededRandom(`daily-challenge:${trackId}:${today}`);
  const pool = getPool('ALL', 'all', null, subjects);
  return shuffleWith(rng, pool)
    .slice(0, DAILY_CHALLENGE_COUNT)
    .map((q) => {
      const correctText = q.options[q.answer];
      const options = shuffleWith(rng, q.options);
      return {
        ...q,
        options,
        answer: options.indexOf(correctText),
      };
    });
}

function readAll(): Record<string, DailyChallengeRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, DailyChallengeRecord>) : {};
  } catch {
    return {};
  }
}

/** Today's completed Daily Challenge result for a track, or null if not yet completed today. */
export function readDailyChallengeResult(
  trackId: TrackId,
  today: string = dateKey(),
): { score: number; total: number } | null {
  const entry = readAll()[trackId];
  if (!entry || entry.date !== today) return null;
  return { score: entry.score, total: entry.total };
}

/** Persist today's Daily Challenge score for a track. */
export function saveDailyChallengeResult(
  trackId: TrackId,
  score: number,
  total: number,
  today: string = dateKey(),
): void {
  try {
    const all = readAll();
    all[trackId] = { date: today, score, total };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage quota errors
  }
}
