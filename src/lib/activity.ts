import { dateKey } from '../game/random';
import type { Mistake } from '../types';

export const ACTIVITY_KEY = 'cpa-daily-activity';
const STATS_KEY = 'cpa-user-stats';
const MISTAKES_KEY = 'cpa-mistakes';
const SYNC_EVENT = 'local-storage-sync';

interface UserStats {
  streak: number;
  lastActiveDate: string;
  totalStudyTime: number;
  totalQuestionsAttempted: number;
  totalCorrectQuestions: number;
}

const defaultStorage = (): Storage | null => (typeof localStorage === 'undefined' ? null : localStorage);

function readJson<T>(storage: Storage, key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(storage: Storage, key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked
  }
}

const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/**
 * Records a finished study session (quiz or game): daily activity, totals and the streak.
 * Shared by quizzes and games so the streak and Home stats count both.
 */
export function recordStudyActivity(
  a: { questionsAnswered: number; correct: number; seconds: number },
  today: string = dateKey(),
  storage: Storage | null = defaultStorage(),
): { streak: number } {
  if (!storage) return { streak: 0 };
  const minutes = Math.ceil(Math.max(0, a.seconds) / 60);

  const activity = readJson<{ date: string; minutes: number; questionsSolved: number }[]>(storage, ACTIVITY_KEY, []);
  const list = Array.isArray(activity) ? activity : [];
  const entry = list.find((x) => x.date === today);
  if (entry) {
    entry.minutes += minutes;
    entry.questionsSolved += a.questionsAnswered;
  } else {
    list.push({ date: today, minutes, questionsSolved: a.questionsAnswered });
  }
  writeJson(storage, ACTIVITY_KEY, list);
  if (typeof window !== 'undefined' && storage === defaultStorage()) {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key: ACTIVITY_KEY, value: list } }));
  }

  const stats = readJson<UserStats | null>(storage, STATS_KEY, null) ?? {
    streak: 1,
    lastActiveDate: today,
    totalStudyTime: 0,
    totalQuestionsAttempted: 0,
    totalCorrectQuestions: 0,
  };
  stats.totalStudyTime = (stats.totalStudyTime || 0) + minutes;
  stats.totalQuestionsAttempted = (stats.totalQuestionsAttempted || 0) + a.questionsAnswered;
  stats.totalCorrectQuestions = (stats.totalCorrectQuestions || 0) + a.correct;
  if (stats.lastActiveDate !== today) {
    const gap = stats.lastActiveDate ? daysBetween(stats.lastActiveDate, today) : NaN;
    stats.streak = gap === 1 ? (stats.streak || 0) + 1 : 1;
    stats.lastActiveDate = today;
  }
  writeJson(storage, STATS_KEY, stats);
  return { streak: stats.streak };
}

export function currentStreak(storage: Storage | null = defaultStorage()): number {
  if (!storage) return 0;
  return Number(readJson<Partial<UserStats>>(storage, STATS_KEY, {}).streak) || 0;
}

/** Adds a wrong answer to the Mistakes pool, once per question. */
export function logMistake(
  m: { questionId: string; subjectCode: string; userAnswer: number },
  storage: Storage | null = defaultStorage(),
): void {
  if (!storage) return;
  const list = readJson<Mistake[]>(storage, MISTAKES_KEY, []);
  const arr = Array.isArray(list) ? list : [];
  if (arr.some((x) => x.questionId === m.questionId)) return;
  arr.push({ ...m, timestamp: Date.now() });
  writeJson(storage, MISTAKES_KEY, arr);
}

/**
 * The streak as of today: the stored streak only updates when someone studies, so a
 * streak whose last study day is before yesterday has already lapsed and shows as 0.
 */
export function liveStreak(stats: { streak?: number; lastActiveDate?: string | null } | null, today: string = dateKey()): number {
  if (!stats?.lastActiveDate || !stats.streak) return 0;
  const gap = daysBetween(stats.lastActiveDate, today);
  return gap === 0 || gap === 1 ? stats.streak : 0;
}
