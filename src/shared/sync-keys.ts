import type { Offer } from './billing';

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
  'cpa-pet',
  'cpa-rank-seen',
  'cpa-question-type',
  'cpa-settings-daily-goal',
  'cpa-settings-difficulty',
  'cpa-settings-timer-preset',
] as const;

export type SyncedKey = (typeof SYNCED_KEYS)[number];

export const isSyncedKey = (k: unknown): k is SyncedKey => typeof k === 'string' && (SYNCED_KEYS as readonly string[]).includes(k);

export const SUBJECTS = ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS', 'CTT', 'CTB', 'CB', 'CAT'] as const;
/** What the user reviews for: the CPA board exam or a technician certification. */
export const TRACKS = ['cpa', 'ctt', 'ctb', 'cb', 'cat'] as const;
export type TrackId = (typeof TRACKS)[number];
export const STATUSES = ['student', 'first-taker', 'retaker', 'working'] as const;

/** Profile as the app sends and receives it over /api. */
export interface ApiProfile {
  firstName: string;
  track: TrackId;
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
  /** proUntil: end of free or paid Pro time (ISO), null if never had Pro. */
  user: { id: string; email: string; name: string; role: Role; proUntil?: string | null } | null;
  profile?: ApiProfile | null;
  state?: { key: string; data: unknown }[];
  announcement?: Announcement | null;
  offer?: Offer | null;
  /** The account was suspended by an admin (the session has been ended). */
  suspended?: boolean;
}

/** GET /api/referrals */
export interface ReferralsResponse {
  code: string;
  proUntil: string | null;
  invitedBy: string | null;
  /** New account (first 7 days) that hasn't used a code yet. */
  canClaim: boolean;
  myReferral: { status: ReferralStatus; days: number } | null;
  settings: {
    refereeDays: number;
    referrerDays: number;
    minQuestions: number;
    monthlyCap: number;
    milestones: { at: number; days: number }[];
  };
  qualified: number;
  daysEarned: number;
  friends: { name: string; status: ReferralStatus; days: number; joinedAt: string }[];
}

export type ReferralStatus = 'pending' | 'qualified' | 'capped' | 'rejected';
