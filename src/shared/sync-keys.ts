/**
 * localStorage keys mirrored to the account (shared by the app and the Worker,
 * which rejects anything else). The theme stays per device and is not synced.
 */
export const SYNCED_KEYS = [
  'cpa-user-stats',
  'cpa-mistakes',
  'cpa-quiz-history',
  'cpa-bookmarks',
  'cpa-daily-activity',
  'cpa-game-progress',
  'cpa-srs',
  'cpa-snl-save',
  'cpa-rank-seen',
  'cpa-question-type',
  'cpa-settings-daily-goal',
  'cpa-settings-difficulty',
  'cpa-settings-timer-preset',
] as const;

export type SyncedKey = (typeof SYNCED_KEYS)[number];

export const isSyncedKey = (k: unknown): k is SyncedKey => typeof k === 'string' && (SYNCED_KEYS as readonly string[]).includes(k);

export const SUBJECTS = ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS'] as const;
export const STATUSES = ['student', 'first-taker', 'retaker', 'working'] as const;

/** Profile as the app sends and receives it over /api. */
export interface ApiProfile {
  firstName: string;
  status: (typeof STATUSES)[number] | null;
  yearLevel: number | null;
  targetExam: string | null;
  focusSubjects: string[];
  dailyQuestions: number;
}

export type Role = 'user' | 'viewer' | 'admin';

export interface Announcement {
  id: number;
  message: string;
  linkUrl: string | null;
  linkLabel: string | null;
  tone: 'info' | 'success' | 'warning';
}

/** GET /api/me */
export interface MeResponse {
  user: { id: string; email: string; name: string; role: Role } | null;
  profile?: ApiProfile | null;
  state?: { key: string; data: unknown }[];
  announcement?: Announcement | null;
  /** The account was suspended by an admin (the session has been ended). */
  suspended?: boolean;
}
