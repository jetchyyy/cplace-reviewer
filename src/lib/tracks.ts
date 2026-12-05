import subjectsData from '../data/subjects.json';
import { TRACKS as TRACK_IDS, type TrackId } from '../shared/sync-keys';
import type { Subject, SubjectCode } from '../types';
import { useProfile } from './profile';

export type { TrackId };

/** What a user reviews for: the CPA board exam or one technician certification. */
export interface Track {
  id: TrackId;
  /** Full name, e.g. "Certified Tax Technician". */
  name: string;
  /** Short label for chips and headings, e.g. "CTT". */
  short: string;
  /** Who runs the exam, shown under the name in onboarding. */
  issuer: string;
  subjects: SubjectCode[];
  /** The mock exam: items drawn from the track's pool, time limit, passing mark. */
  mock: { items: number | 'all'; minutes: number; passing: number };
}

const ALL_TRACKS: Record<TrackId, Track> = {
  cpa: {
    id: 'cpa',
    name: 'CPA Licensure Exam',
    short: 'CPALE',
    issuer: 'PRC Board of Accountancy · 6 subjects',
    subjects: ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS'],
    mock: { items: 'all', minutes: 120, passing: 75 },
  },
  ctt: {
    id: 'ctt',
    name: 'Certified Tax Technician',
    short: 'CTT',
    issuer: 'Philippine Association of Certified Tax Technicians',
    subjects: ['CTT'],
    mock: { items: 40, minutes: 90, passing: 70 },
  },
  ctb: {
    id: 'ctb',
    name: 'Certified Tax Bookkeeper',
    short: 'CTB',
    issuer: 'National Institute of Taxation',
    subjects: ['CTB'],
    mock: { items: 50, minutes: 120, passing: 70 },
  },
  cb: {
    id: 'cb',
    name: 'Certified Bookkeeper',
    short: 'CB',
    issuer: 'Institute of Certified Bookkeepers',
    subjects: ['CB'],
    mock: { items: 50, minutes: 120, passing: 70 },
  },
  cat: {
    id: 'cat',
    name: 'Certified Accounting Technician',
    short: 'CAT',
    issuer: 'National Institute of Accounting Technicians',
    subjects: ['CAT'],
    mock: { items: 50, minutes: 120, passing: 70 },
  },
};

const SUBJECTS = subjectsData as Subject[];
const LIVE_CODES = new Set(SUBJECTS.map((s) => s.code));

/** Tracks whose content has shipped (every subject is in subjects.json), in display order. */
export const TRACKS: Track[] = TRACK_IDS.map((id) => ALL_TRACKS[id]).filter((t) => t.subjects.every((s) => LIVE_CODES.has(s)));

export const DEFAULT_TRACK: TrackId = 'cpa';

/** The track for an id, falling back to CPA for unknown or not-yet-live tracks. */
export function trackOf(id?: string | null): Track {
  return TRACKS.find((t) => t.id === id) ?? ALL_TRACKS[DEFAULT_TRACK];
}

/** The track a subject belongs to (each subject is in exactly one). */
export function trackOfSubject(code: string): Track {
  return Object.values(ALL_TRACKS).find((t) => (t.subjects as string[]).includes(code)) ?? ALL_TRACKS[DEFAULT_TRACK];
}

/** subjects.json entries for a track, in the track's order. */
export function subjectsOf(track: Track): Subject[] {
  return track.subjects.map((c) => SUBJECTS.find((s) => s.code === c)).filter((s): s is Subject => Boolean(s));
}

/** The signed-in user's track (CPA until they pick another). */
export function useTrack(): Track {
  const { profile } = useProfile();
  return trackOf(profile?.track);
}
