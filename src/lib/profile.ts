import { useLocalStorage } from '../hooks/useLocalStorage';
import type { SubjectCode } from '../types';
import type { TrackId } from '../shared/sync-keys';

export type ReviewerStatus = 'student' | 'first-taker' | 'retaker' | 'working';

/** Answers from the sign-up onboarding. TODO(db): store with the user record. */
export interface Profile {
  /** CPA board exam or a technician certification; missing means CPA (profiles saved before tracks). */
  track?: TrackId;
  status: ReviewerStatus;
  /** BSA year level, students only (1-5). */
  yearLevel?: number;
  /** Target exam sitting, e.g. "2027-05", or "later" / "unsure". */
  targetExam?: string;
  focusSubjects: SubjectCode[];
  /** Questions per day; drives the Home daily goal. */
  dailyQuestions: number;
}

export const DEFAULT_DAILY_QUESTIONS = 30;
const PROFILE_KEY = 'cpa-profile';

export function useProfile() {
  const [profile, setProfile] = useLocalStorage<Profile | null>(PROFILE_KEY, null);
  return { profile, setProfile };
}

/** The next three months, for certifications that schedule exams through the year. */
export function nextMonths(now = new Date(), count = 3): { value: string; label: string }[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + 1 + i, 1);
    return {
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('en-PH', { month: 'long', year: 'numeric' }),
    };
  });
}

/** The next two CPALE sittings (May and October) after `now`. */
export function nextSittings(now = new Date()): { value: string; label: string }[] {
  const out: { value: string; label: string }[] = [];
  for (let y = now.getFullYear(); out.length < 2; y++) {
    for (const m of [4, 9]) {
      if (new Date(y, m, 1) > now && out.length < 2) {
        out.push({
          value: `${y}-${String(m + 1).padStart(2, '0')}`,
          label: `${new Date(y, m).toLocaleString('en-PH', { month: 'long' })} ${y}`,
        });
      }
    }
  }
  return out;
}
