import type { QuestionCategory } from '../types';

export type RankId = 'reviewee' | 'staff' | 'senior' | 'manager' | 'partner' | 'cpa';

export interface Rank {
  id: RankId;
  name: string;
  minXp: number;
}

export const RANKS: Rank[] = [
  { id: 'reviewee', name: 'Reviewee', minXp: 0 },
  { id: 'staff', name: 'Audit Staff', minXp: 500 },
  { id: 'senior', name: 'Senior Associate', minXp: 1500 },
  { id: 'manager', name: 'Manager', minXp: 3500 },
  { id: 'partner', name: 'Partner', minXp: 7000 },
  { id: 'cpa', name: 'Board-Ready CPA', minXp: 12000 },
];

export const XP_LIGHTNING_CORRECT = 5;
export const XP_MATCH_COMPLETE = 30;
export const XP_CROSSWORD_BASE = 60;
export const XP_CROSSWORD_HINT_COST = 10;
export const XP_SNL_WIN = 50;
export const XP_BOSS_WIN = 80;
export const XP_DAILY_COMPLETE = 30;
/** Per correct item in a puzzle game round. */
export const XP_PUZZLE_CORRECT = 10;

/** XP for a correct answer. `combo` counts consecutive correct answers including this one. */
export function xpForAnswer(category: QuestionCategory, combo: number): number {
  const base = category === 'problem' ? 15 : 10;
  return base + Math.min(2 * Math.max(0, combo - 1), 10);
}

export function rankForXp(xp: number): { rank: Rank; next: Rank | null; progress: number } {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].minXp) idx = i;
  const rank = RANKS[idx];
  const next = RANKS[idx + 1] ?? null;
  const progress = next ? (xp - rank.minXp) / (next.minXp - rank.minXp) : 1;
  return { rank, next, progress: Math.min(1, Math.max(0, progress)) };
}

export function crosswordReward(hints: number): number {
  return Math.max(0, XP_CROSSWORD_BASE - XP_CROSSWORD_HINT_COST * hints);
}
