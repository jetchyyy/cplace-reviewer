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
