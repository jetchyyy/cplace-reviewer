import subjectsData from './subjects.json';
import { STATS } from 'virtual:site-data';
import { TRACKS } from '../lib/tracks';

/**
 * Counts for the landing and login pages. They are worked out at build time
 * (see siteData() in vite.config.ts), so these pages don't load the question bank.
 */
const subjects = subjectsData as { code: string; name: string; description: string; coverage: string[] }[];
const CPA_CODES = new Set<string>(TRACKS.find((t) => t.id === 'cpa')?.subjects ?? []);

/** The six CPA board subjects. */
export const SITE_SUBJECTS = subjects.filter((s) => CPA_CODES.has(s.code));

/** Live technician certifications (one subject each), for the landing page. */
export const SITE_CERTS = TRACKS.filter((t) => t.id !== 'cpa').map((t) => ({
  code: t.short,
  name: t.name,
  issuer: t.issuer,
  questions: STATS.questionsBySubject[t.subjects[0]] ?? 0,
}));

export const SITE_STATS = {
  ...STATS,
  subjects: SITE_SUBJECTS.length,
  topics: subjects.reduce((n, s) => n + s.coverage.length, 0),
};

export const SITE_GAMES = [
  { name: 'Quick Run', blurb: 'Fast quiz, build combos' },
  { name: 'Swipe Cards', blurb: 'Got it or not yet' },
  { name: 'Match', blurb: 'Pair terms and meanings' },
  { name: 'Lightning', blurb: '60s true or false' },
  { name: 'Crossword', blurb: 'Terms, laws and rates' },
  { name: 'Snakes & Ladders', blurb: 'Vs Ody or friends' },
] as const;

export const SITE_RESOURCES = [
  'By topic',
  'Formulas',
  'Tax rates',
  'Audit checklists',
  'Mnemonics',
] as const;
