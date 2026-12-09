import type { Question } from '../types';
import { seededRandom, shuffleWith } from './random';

export const DAILY_LENGTH = 5;

/**
 * Deterministically picks `count` (default 5) questions for a given YYYY-MM-DD `date`.
 * Everyone with the same track pool gets the exact same questions in the same order.
 * Guarantees at least one `problem` question when the pool contains any.
 */
export function dailyQuestions(date: string, pool: Question[], count = DAILY_LENGTH): Question[] {
  const n = Math.min(count, pool.length);
  if (n <= 0) return [];

  const rng = seededRandom(`daily:${date}`);
  const shuffled = shuffleWith(rng, pool);
  const picked = shuffled.slice(0, n);

  if (!picked.some((q) => q.category === 'problem')) {
    const problem = shuffled.slice(n).find((q) => q.category === 'problem');
    if (problem) {
      const replaceIdx = Math.floor(rng() * n);
      picked[replaceIdx] = problem;
    }
  }

  return picked;
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function previousDate(date: string): string | null {
  const m = DATE_RE.exec(date);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) - 1));
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Counts consecutive calendar dates with a `daily:YYYY-MM-DD` entry in `best`,
 * ending at `today` (or yesterday if today hasn't been completed yet).
 */
export function dailyStreak(best: Record<string, number>, today: string): number {
  if (!DATE_RE.test(today)) return 0;

  let cursor: string | null = best[`daily:${today}`] !== undefined ? today : previousDate(today);
  let streak = 0;

  while (cursor && best[`daily:${cursor}`] !== undefined) {
    streak += 1;
    cursor = previousDate(cursor);
  }

  return streak;
}

/** Formats the shareable text summary for a Daily Challenge result. */
export function formatShareText(date: string, score: number, total: number, results?: boolean[]): string {
  const strip =
    results && results.length === total
      ? results
      : Array.from({ length: total }, (_, i) => i < score);
  const squares = strip.map((ok) => (ok ? '🟩' : '🟥')).join('');
  return `CEEPA Daily Challenge ${date}: ${score}/${total} ${squares} — ceepa`;
}

/** Milliseconds remaining until local midnight (start of the next calendar day). */
export function msUntilMidnight(now: Date = new Date()): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, midnight.getTime() - now.getTime());
}

/** Formats a millisecond duration as HH:MM:SS. */
export function formatCountdown(ms: number): string {
  const totalSeconds = Math.floor(Math.max(0, ms) / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}
