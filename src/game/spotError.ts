import type { SpotErrorPuzzle } from '../data/spotTheError';
import { shuffleWith } from './random';

export const SPOT_ROUND_SIZE = 5;
export const SPOT_MAX_TRIES = 2;
export const SPOT_BASE_POINTS = 100;
export const SPOT_MAX_TIME_BONUS = 50;

/** Seconds at or below which the player earns the full time bonus. */
const FAST_SECONDS = 10;
/** Seconds at or above which the time bonus drops to 0. */
const SLOW_SECONDS = 40;

export interface SpotScoreBreakdown {
  basePoints: number;
  timeBonus: number;
  total: number;
}

/**
 * Filters puzzles to `subject` if any puzzles match it; otherwise returns all puzzles.
 * This ensures non-matching Play filters (e.g. ALL, TAX, RFBT) still produce a playable round.
 */
export function filterPuzzlesBySubject(
  puzzles: readonly SpotErrorPuzzle[],
  subject: string = 'ALL',
): SpotErrorPuzzle[] {
  if (!subject || subject === 'ALL') return [...puzzles];
  const matched = puzzles.filter((p) => p.subject === subject);
  return matched.length > 0 ? matched : [...puzzles];
}

/** Builds a shuffled round of up to `count` puzzles for the chosen subject filter. */
export function buildSpotRound(
  puzzles: readonly SpotErrorPuzzle[],
  subject: string = 'ALL',
  count: number = SPOT_ROUND_SIZE,
  rng: () => number = Math.random,
): SpotErrorPuzzle[] {
  const pool = filterPuzzlesBySubject(puzzles, subject);
  if (pool.length === 0 || count <= 0) return [];
  return shuffleWith(rng, pool).slice(0, Math.min(count, pool.length));
}

/**
 * Scores a completed puzzle attempt.
 * - First try: full base points (100) + full time bonus (up to 50).
 * - Second try: half base points (50) + half time bonus (up to 25).
 * - Missed / invalid attempt: 0 points.
 */
export function scoreSpotAttempt(params: {
  correct: boolean;
  attempt: number;
  elapsedSeconds: number;
}): SpotScoreBreakdown {
  const { correct, attempt, elapsedSeconds } = params;
  if (!correct || attempt < 1 || attempt > SPOT_MAX_TRIES) {
    return { basePoints: 0, timeBonus: 0, total: 0 };
  }

  const seconds = Math.max(0, Number.isFinite(elapsedSeconds) ? elapsedSeconds : SLOW_SECONDS);
  const ratio =
    seconds <= FAST_SECONDS
      ? 1
      : seconds >= SLOW_SECONDS
        ? 0
        : (SLOW_SECONDS - seconds) / (SLOW_SECONDS - FAST_SECONDS);
  const rawTimeBonus = Math.round(SPOT_MAX_TIME_BONUS * ratio);

  const multiplier = attempt === 1 ? 1 : 0.5;
  const basePoints = Math.round(SPOT_BASE_POINTS * multiplier);
  const timeBonus = Math.round(rawTimeBonus * multiplier);
  return {
    basePoints,
    timeBonus,
    total: basePoints + timeBonus,
  };
}

/** Formats a peso amount with ₱ and thousands separators; negatives use accounting parentheses. */
export function formatPeso(amount: number): string {
  const absFormatted = Math.abs(amount).toLocaleString('en-PH', {
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `(₱${absFormatted})` : `₱${absFormatted}`;
}
