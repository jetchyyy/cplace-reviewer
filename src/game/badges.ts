import { SUBJECT_CODES } from '../types';
import type { GameProgress } from './progress';
import { RANKS } from './xp';

export interface Badge {
  id: string;
  name: string;
  description: string;
  /** lucide-react icon name */
  icon: string;
}

export const BADGES: Badge[] = [
  { id: 'first_run', name: 'First Run', description: 'Finish your first Quick Run', icon: 'Zap' },
  { id: 'flawless_run', name: 'Flawless', description: 'Get every answer right in a run of 5 or more', icon: 'Sparkles' },
  { id: 'streak_7', name: 'One-Week Streak', description: 'Study 7 days in a row', icon: 'Flame' },
  { id: 'streak_30', name: 'One-Month Streak', description: 'Study 30 days in a row', icon: 'Flame' },
  { id: 'first_crossword', name: 'Wordsmith', description: 'Finish your first crossword', icon: 'PenLine' },
  { id: 'crossword_no_hints', name: 'No Hints Needed', description: 'Finish a crossword without hints', icon: 'Brain' },
  { id: 'snl_win', name: 'Top of the Board', description: 'Win a game of Snakes & Ladders', icon: 'Dices' },
  { id: 'lightning_20', name: 'Lightning Fast', description: 'Score 20 or more in Lightning', icon: 'Timer' },
  ...SUBJECT_CODES.map((s) => ({
    id: `subject_80_${s}`,
    name: `${s} 80%`,
    description: `Reach 80% accuracy over 20+ ${s} answers`,
    icon: 'Target',
  })),
  ...RANKS.slice(1).map((r) => ({ id: `rank_${r.id}`, name: r.name, description: `Reach the ${r.name} rank`, icon: 'Award' })),
];

/** Ids of badges whose conditions are met but which are not yet in `p.badges`. */
export function evaluateBadges(p: GameProgress, ctx: { streak: number }): string[] {
  const earned: string[] = [];
  const c = p.counters;
  if (c.runs >= 1) earned.push('first_run');
  if (c.flawlessRuns >= 1) earned.push('flawless_run');
  if (ctx.streak >= 7) earned.push('streak_7');
  if (ctx.streak >= 30) earned.push('streak_30');
  if (c.crosswords >= 1) earned.push('first_crossword');
  if (c.crosswordsNoHint >= 1) earned.push('crossword_no_hints');
  if (c.snlWins >= 1) earned.push('snl_win');
  if (Object.entries(p.best).some(([k, v]) => k.startsWith('lightning:') && v >= 20)) earned.push('lightning_20');
  for (const s of SUBJECT_CODES) {
    const st = p.subjectStats[s];
    if (st && st.answered >= 20 && st.correct / st.answered >= 0.8) earned.push(`subject_80_${s}`);
  }
  for (const r of RANKS.slice(1)) if (p.xp >= r.minXp) earned.push(`rank_${r.id}`);
  const owned = new Set(p.badges);
  return earned.filter((id) => !owned.has(id));
}
