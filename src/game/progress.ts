import type { SubjectCode } from '../types';
import { SUBJECT_CODES } from '../types';
import { coinsForEvent, COIN_WIN_BONUS } from './coins';
import { advanceMissions, generateDailyMissions, type GameEvent, type Mission } from './missions';
import { evaluateBadges } from './badges';
import {
  crosswordReward, rankForXp, xpForAnswer, XP_CROSSWORD_WORD, XP_MATCH_PAIR, XP_SWIPE_GOT_IT, XP_BOSS_WIN, XP_DAILY_COMPLETE, XP_LIGHTNING_CORRECT, XP_MATCH_COMPLETE, XP_PUZZLE_CORRECT, XP_SNL_WIN,
} from './xp';

export const PROGRESS_KEY = 'cpa-game-progress';

export interface GameProgress {
  version: 1;
  xp: number;
  /** Spendable on hints; earned by answering (see game/coins.ts). */
  coins: number;
  /** Local date the Pro daily coin bonus was last claimed. */
  coinBonusDate: string;
  badges: string[];
  missionsDate: string;
  missions: Mission[];
  best: Record<string, number>;
  subjectStats: Record<SubjectCode, { answered: number; correct: number }>;
  counters: {
    runs: number; crosswords: number; crosswordsNoHint: number; snlWins: number; flawlessRuns: number;
    bossWins: number; dailies: number; puzzles: number;
  };
}

export function defaultProgress(): GameProgress {
  return {
    version: 1,
    xp: 0,
    coins: 0,
    coinBonusDate: '',
    badges: [],
    missionsDate: '',
    missions: [],
    best: {},
    subjectStats: Object.fromEntries(SUBJECT_CODES.map((s) => [s, { answered: 0, correct: 0 }])) as GameProgress['subjectStats'],
    counters: { runs: 0, crosswords: 0, crosswordsNoHint: 0, snlWins: 0, flawlessRuns: 0, bossWins: 0, dailies: 0, puzzles: 0 },
  };
}

const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Reads progress, keeping only valid fields over the defaults. Never throws. */
export function loadProgress(storage: Pick<Storage, 'getItem'>): GameProgress {
  const p = defaultProgress();
  let raw: unknown;
  try {
    const s = storage.getItem(PROGRESS_KEY);
    raw = s ? JSON.parse(s) : null;
  } catch {
    return p;
  }
  if (!isObj(raw)) return p;

  p.xp = num(raw.xp, 0);
  p.coins = Math.floor(num(raw.coins, 0));
  if (typeof raw.coinBonusDate === 'string') p.coinBonusDate = raw.coinBonusDate;
  if (Array.isArray(raw.badges)) p.badges = raw.badges.filter((b): b is string => typeof b === 'string');
  if (typeof raw.missionsDate === 'string' && Array.isArray(raw.missions)) {
    const ms = raw.missions.filter(
      (m): m is Mission => isObj(m) && typeof m.id === 'string' && typeof m.templateId === 'string' && typeof m.label === 'string'
        && typeof m.target === 'number' && typeof m.progress === 'number' && typeof m.reward === 'number',
    );
    p.missionsDate = raw.missionsDate;
    p.missions = ms.map((m) => ({ ...m, done: m.progress >= m.target }));
  }
  if (isObj(raw.best)) for (const [k, v] of Object.entries(raw.best)) if (typeof v === 'number' && Number.isFinite(v)) p.best[k] = v;
  if (isObj(raw.subjectStats)) {
    for (const s of SUBJECT_CODES) {
      const v = raw.subjectStats[s];
      if (isObj(v)) p.subjectStats[s] = { answered: num(v.answered, 0), correct: num(v.correct, 0) };
    }
  }
  if (isObj(raw.counters)) {
    for (const k of Object.keys(p.counters) as (keyof GameProgress['counters'])[]) p.counters[k] = num(raw.counters[k], 0);
  }
  return p;
}

export function saveProgress(storage: Pick<Storage, 'setItem'>, p: GameProgress): void {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // storage full or blocked: progress stays in memory for this session
  }
}

export function ensureToday(p: GameProgress, today: string, weak: SubjectCode | null, scope?: SubjectCode[]): GameProgress {
  if (p.missionsDate === today && p.missions.length > 0) return p;
  return { ...p, missionsDate: today, missions: generateDailyMissions(today, weak, scope) };
}

export interface ApplyResult {
  progress: GameProgress;
  xpGained: number;
  rankedUp: boolean;
  newBadges: string[];
  completedMissions: Mission[];
}

function eventXp(e: GameEvent): number {
  switch (e.type) {
    case 'answer': return e.correct ? xpForAnswer(e.category, e.combo) : 0;
    case 'lightning_complete': return XP_LIGHTNING_CORRECT * Math.max(0, e.score);
    case 'match_complete': return XP_MATCH_COMPLETE;
    case 'crossword_complete': return crosswordReward(e.hints);
    case 'snl_win': return XP_SNL_WIN;
    case 'boss_win': return XP_BOSS_WIN;
    case 'daily_complete': return XP_DAILY_COMPLETE;
    case 'puzzle_complete': return XP_PUZZLE_CORRECT * Math.max(0, e.correct);
    case 'swipe_review': return e.gotIt ? XP_SWIPE_GOT_IT : 0;
    case 'round_exit': {
      const per = { journal: XP_PUZZLE_CORRECT, hangman: XP_PUZZLE_CORRECT, spot: XP_PUZZLE_CORRECT, lightning: XP_LIGHTNING_CORRECT, match: XP_MATCH_PAIR, crossword: XP_CROSSWORD_WORD }[e.game];
      return per * Math.max(0, e.correct);
    }
    default: return 0;
  }
}

export function applyEvent(p: GameProgress, event: GameEvent, ctx: { streak: number }): ApplyResult {
  const next: GameProgress = {
    ...p,
    best: { ...p.best },
    subjectStats: { ...p.subjectStats },
    counters: { ...p.counters },
    badges: [...p.badges],
  };

  switch (event.type) {
    case 'answer': {
      const s = next.subjectStats[event.subject] ?? { answered: 0, correct: 0 };
      next.subjectStats[event.subject] = { answered: s.answered + 1, correct: s.correct + (event.correct ? 1 : 0) };
      break;
    }
    case 'run_complete':
      next.counters.runs += 1;
      if (event.total >= 5 && event.correct === event.total) next.counters.flawlessRuns += 1;
      break;
    case 'crossword_complete':
      next.counters.crosswords += 1;
      if (event.hints === 0) next.counters.crosswordsNoHint += 1;
      break;
    case 'snl_win':
      next.counters.snlWins += 1;
      break;
    case 'boss_win':
      next.counters.bossWins += 1;
      break;
    case 'daily_complete': {
      // one Daily Challenge per date: replays don't add XP or counters
      const k = `daily:${event.date}`;
      if (next.best[k] !== undefined) return { progress: p, xpGained: 0, rankedUp: false, newBadges: [], completedMissions: [] };
      next.best[k] = event.score;
      next.counters.dailies += 1;
      break;
    }
    case 'puzzle_complete': {
      next.counters.puzzles += 1;
      const k = `${event.game}:best`;
      next.best[k] = Math.max(next.best[k] ?? 0, event.correct);
      break;
    }
    case 'lightning_complete': {
      const k = `lightning:${event.subject}`;
      next.best[k] = Math.max(next.best[k] ?? 0, event.score);
      break;
    }
    case 'match_complete': {
      const k = `match:${event.subject}`;
      next.best[k] = next.best[k] === undefined ? event.seconds : Math.min(next.best[k], event.seconds);
      break;
    }
  }

  const before = p.missions;
  next.missions = advanceMissions(before, event);
  const completedMissions = next.missions.filter((m, i) => m.done && !before[i]?.done);

  const xpGained = eventXp(event) + completedMissions.reduce((sum, m) => sum + m.reward, 0);
  next.xp = p.xp + xpGained;
  next.coins = p.coins + coinsForEvent(event) + COIN_WIN_BONUS * completedMissions.length;
  const rankedUp = rankForXp(next.xp).rank.id !== rankForXp(p.xp).rank.id;

  const newBadges = evaluateBadges(next, ctx);
  next.badges.push(...newBadges);

  return { progress: next, xpGained, rankedUp, newBadges, completedMissions };
}
