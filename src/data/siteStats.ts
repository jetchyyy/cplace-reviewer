import subjectsData from './subjects.json';
import { QUESTIONS_BY_SUBJECT } from './questionBank';
import { SUBJECT_CODES } from '../types';
import { GLOSSARY } from './glossary';
import far from './flashcards/far.json';
import afar from './flashcards/afar.json';
import aud from './flashcards/aud.json';
import tax from './flashcards/tax.json';
import rfbt from './flashcards/rfbt.json';
import mas from './flashcards/mas.json';
import lFar from './lightning/far.json';
import lAfar from './lightning/afar.json';
import lAud from './lightning/aud.json';
import lTax from './lightning/tax.json';
import lRfbt from './lightning/rfbt.json';
import lMas from './lightning/mas.json';

/** Live counts for the landing page, computed from the bundled content. */
const subjects = subjectsData as { code: string; name: string; description: string; coverage: string[] }[];

export const SITE_SUBJECTS = subjects;

export const SITE_STATS = {
  questions: SUBJECT_CODES.reduce((n, s) => n + QUESTIONS_BY_SUBJECT[s].length, 0),
  questionsBySubject: Object.fromEntries(SUBJECT_CODES.map((s) => [s, QUESTIONS_BY_SUBJECT[s].length])) as Record<string, number>,
  flashcards: [far, afar, aud, tax, rfbt, mas].reduce((n, d) => n + d.length, 0),
  lightning: [lFar, lAfar, lAud, lTax, lRfbt, lMas].reduce((n, d) => n + d.length, 0),
  glossary: GLOSSARY.length,
  subjects: subjects.length,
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
