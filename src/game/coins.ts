import type { GameEvent } from './missions';

/**
 * Coins: earned by answering, spent on hints. Every price and rate lives here so they can be
 * tuned in one place.
 */
export const COIN_PER_ANSWER = 1;
/** Extra coin for a correct answer, so a correct answer earns 2 in total. */
export const COIN_CORRECT_BONUS = 1;
/** Bonus for winning a game, finishing the Daily Challenge or completing a mission. */
export const COIN_WIN_BONUS = 5;
/** Pro members get this once per day, the first time they open a page with coins. */
export const PRO_DAILY_COIN_BONUS = 30;

export const HINTS = {
  /** Remove one wrong choice. */
  removeOne: { price: 5, label: 'Remove 1 wrong' },
  /** Remove two wrong choices. */
  fiftyFifty: { price: 10, label: '50/50' },
  /** Show the topic and reference the question is drawn from. */
  clue: { price: 3, label: 'Show clue' },
  /** Word games: reveal one letter of the answer. */
  revealLetter: { price: 5, label: 'Reveal a letter' },
} as const;

export type HintId = keyof typeof HINTS;

/**
 * Coins earned for one event. Answers pay per question; games that don't report each answer
 * pay for what the round contained.
 */
export function coinsForEvent(e: GameEvent): number {
  switch (e.type) {
    case 'answer':
      return COIN_PER_ANSWER + (e.correct ? COIN_CORRECT_BONUS : 0);
    case 'swipe_review':
      return COIN_PER_ANSWER + (e.gotIt ? COIN_CORRECT_BONUS : 0);
    case 'match_complete':
      // every pair ends up matched, so each counts as a correct answer
      return (COIN_PER_ANSWER + COIN_CORRECT_BONUS) * Math.max(0, e.pairs ?? 6);
    case 'lightning_complete':
      return (COIN_PER_ANSWER + COIN_CORRECT_BONUS) * Math.max(0, e.score);
    case 'puzzle_complete':
      return COIN_PER_ANSWER * Math.max(0, e.total) + COIN_CORRECT_BONUS * Math.max(0, e.correct);
    case 'round_exit':
      return COIN_PER_ANSWER * Math.max(0, e.answered) + COIN_CORRECT_BONUS * Math.max(0, e.correct);
    case 'crossword_complete':
      return COIN_WIN_BONUS * 2;
    case 'snl_win':
    case 'boss_win':
    case 'daily_complete':
      return COIN_WIN_BONUS;
    default:
      return 0;
  }
}

/** Indices of wrong choices a hint may remove: not the answer and not already removed. */
export function removableChoices(optionCount: number, answer: number, removed: ReadonlySet<number>): number[] {
  return Array.from({ length: optionCount }, (_, i) => i).filter((i) => i !== answer && !removed.has(i));
}

/**
 * Picks `count` wrong choices to remove, always leaving at least one wrong choice so a
 * question never reduces to its answer alone.
 */
export function pickChoicesToRemove(
  optionCount: number,
  answer: number,
  removed: ReadonlySet<number>,
  count: number,
  rng: () => number = Math.random,
): number[] {
  const pool = removableChoices(optionCount, answer, removed);
  const take = Math.max(0, Math.min(count, pool.length - 1));
  const out: number[] = [];
  while (out.length < take) {
    const i = Math.floor(rng() * pool.length);
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}
