import { dateKey } from '../game/random';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { DailyActivity, QuizSession } from '../types';
import { ACTIVITY_KEY } from './activity';
import { useSession } from './auth';
import { proDaysLeft } from './referral';

/**
 * What the Free plan includes. Pro (paid, or earned by inviting friends) removes these limits.
 * Enforced in the app for now; the numbers match the Free plan text in the database seed.
 */
export const FREE_LIMITS = {
  /** Questions answered per day, across quizzes, practice and games. */
  dailyQuestions: 30,
  /** Full mock board exams a free user can take (the sample). */
  mockExams: 1,
  /** Most recent mistakes a free user can see and re-drill. */
  mistakes: 20,
} as const;

/** Show the remaining-questions hint once a free user has this many or fewer left today. */
export const LOW_QUESTIONS_HINT_THRESHOLD = 10;

export const QUIZ_HISTORY_KEY = 'cpa-quiz-history';

/** True while the signed-in user has Pro time left. */
export function isProUntil(proUntil: string | null | undefined, now = Date.now()): boolean {
  return proDaysLeft(proUntil, now) > 0;
}

/** Whether the signed-in user has Pro right now. */
export function useIsPro(): boolean {
  const { session } = useSession();
  return isProUntil(session?.proUntil);
}

export const formatPhp = (n: number) => `₱${n.toLocaleString('en-PH')}`;

/** Questions answered on the given local calendar date (defaults to today). */
export function questionsAnsweredToday(
  activity: readonly Pick<DailyActivity, 'date' | 'questionsSolved'>[] | null | undefined,
  today: string = dateKey(),
): number {
  if (!Array.isArray(activity)) return 0;
  let total = 0;
  for (const entry of activity) {
    if (entry?.date === today) {
      const n = Number(entry.questionsSolved);
      if (Number.isFinite(n) && n > 0) total += n;
    }
  }
  return total;
}

/** How many free questions remain on the given local calendar date (clamped to >= 0). */
export function remainingFreeQuestions(
  activity: readonly Pick<DailyActivity, 'date' | 'questionsSolved'>[] | null | undefined,
  today: string = dateKey(),
  limit: number = FREE_LIMITS.dailyQuestions,
): number {
  return Math.max(0, limit - questionsAnsweredToday(activity, today));
}

/** Number of completed full mock board exams recorded in quiz history. */
export function mockExamsTaken(
  history: readonly Pick<QuizSession, 'isMock' | 'isCompleted'>[] | null | undefined,
): number {
  if (!Array.isArray(history)) return 0;
  let count = 0;
  for (const session of history) {
    if (session?.isMock === true && session.isCompleted !== false) count += 1;
  }
  return count;
}

/** How many free mock board exams remain (clamped to >= 0). */
export function remainingFreeMockExams(
  history: readonly Pick<QuizSession, 'isMock' | 'isCompleted'>[] | null | undefined,
  limit: number = FREE_LIMITS.mockExams,
): number {
  return Math.max(0, limit - mockExamsTaken(history));
}

/**
 * Orders mistakes most-recent first and splits them into the ones visible on the
 * user's plan and the older ones held back for Pro. Never mutates or deletes items.
 */
export function partitionMistakes<T extends { timestamp?: number }>(
  mistakes: readonly T[] | null | undefined,
  isPro: boolean,
  limit: number = FREE_LIMITS.mistakes,
): { visible: T[]; hidden: T[]; hiddenCount: number } {
  if (!Array.isArray(mistakes) || mistakes.length === 0) {
    return { visible: [], hidden: [], hiddenCount: 0 };
  }
  const sorted = mistakes
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => (b.item.timestamp ?? 0) - (a.item.timestamp ?? 0) || b.idx - a.idx)
    .map((x) => x.item);
  if (isPro || sorted.length <= limit) {
    return { visible: sorted, hidden: [], hiddenCount: 0 };
  }
  const visible = sorted.slice(0, limit);
  const hidden = sorted.slice(limit);
  return { visible, hidden, hiddenCount: hidden.length };
}

/** Reads daily activity directly from storage for synchronous cap checks. */
export function readDailyActivity(
  storage: Storage | null = typeof localStorage === 'undefined' ? null : localStorage,
): DailyActivity[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(ACTIVITY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DailyActivity[]) : [];
  } catch {
    return [];
  }
}

export interface FreeLimitsState {
  isPro: boolean;
  answeredToday: number;
  dailyLimit: number;
  /** Remaining free questions today (`Infinity` for Pro users). */
  remainingQuestions: number;
  canAnswerQuestions: boolean;
  /** True for free users with <= 10 questions left today. */
  showLowQuestionsHint: boolean;
  mocksTaken: number;
  mockLimit: number;
  /** Remaining free mock exams (`Infinity` for Pro users). */
  remainingMocks: number;
  canTakeMock: boolean;
  mistakesLimit: number;
}

/** Live view of the signed-in user's Free-plan limits (unlimited for Pro). */
export function useFreeLimits(): FreeLimitsState {
  const isPro = useIsPro();
  const [activity] = useLocalStorage<DailyActivity[]>(ACTIVITY_KEY, []);
  const [history] = useLocalStorage<QuizSession[]>(QUIZ_HISTORY_KEY, []);
  const today = dateKey();

  const answeredToday = questionsAnsweredToday(activity, today);
  const remainingQuestions = isPro ? Infinity : remainingFreeQuestions(activity, today);
  const mocksTaken = mockExamsTaken(history);
  const remainingMocks = isPro ? Infinity : remainingFreeMockExams(history);

  return {
    isPro,
    answeredToday,
    dailyLimit: FREE_LIMITS.dailyQuestions,
    remainingQuestions,
    canAnswerQuestions: isPro || remainingQuestions > 0,
    showLowQuestionsHint: !isPro && remainingQuestions <= LOW_QUESTIONS_HINT_THRESHOLD,
    mocksTaken,
    mockLimit: FREE_LIMITS.mockExams,
    remainingMocks,
    canTakeMock: isPro || remainingMocks > 0,
    mistakesLimit: FREE_LIMITS.mistakes,
  };
}

/** Five plan cards fill their rows: 2+2+1 on tablets, 3+2 on desktop. */
export const FIVE_PLAN_GRID =
  'grid-cols-1 md:grid-cols-2 xl:grid-cols-6 md:[&>*:last-child]:col-span-2 xl:[&>*]:col-span-2 xl:[&>*:nth-child(n+4)]:col-span-3';
