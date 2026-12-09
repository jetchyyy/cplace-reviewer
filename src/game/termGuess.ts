import { seededRandom, shuffleWith } from './random';

export const MAX_MISSES = 6;
export const ROUND_SIZE = 5;
export const MIN_TERM_LENGTH = 4;
export const MAX_TERM_LENGTH = 18;
export const ALPHABET: readonly string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export interface TermGuessEntry {
  id: string;
  answer: string;
  clue: string;
  meaning?: string;
  subjectCode?: string;
  topic?: string;
  reference?: string;
}

export type TermStatus = 'playing' | 'won' | 'lost';

export interface TermGuessState<T extends TermGuessEntry = TermGuessEntry> {
  entry: T;
  normalized: string;
  letters: string;
  uniqueLetters: string[];
  guessed: string[];
  misses: number;
  hintsUsed: number;
  status: TermStatus;
}

export interface DisplayChar {
  char: string;
  isLetter: boolean;
  revealed: boolean;
}

/**
 * Normalizes a term to uppercase A–Z letters, single spaces, and hyphens.
 * Multi-word and hyphenated terms keep their gaps; other punctuation is stripped.
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/['’.]/g, '')
    .replace(/[^A-Z\s-]/g, ' ')
    .replace(/\s*-\s*/g, '-')
    .replace(/-+/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^-+|-+$/g, '')
    .trim();
}

/** Strips spaces and hyphens, returning only the A–Z letters to be guessed. */
export function lettersOnly(normalized: string): string {
  return normalized.replace(/[^A-Z]/g, '');
}

/** True when the term has 4–18 A–Z letters after normalization. */
export function isEligibleTerm(answer: string): boolean {
  const len = lettersOnly(normalizeAnswer(answer)).length;
  return len >= MIN_TERM_LENGTH && len <= MAX_TERM_LENGTH;
}

/** Filters entries to eligible terms and deduplicates by normalized letters. */
export function eligibleTerms<T extends TermGuessEntry>(entries: readonly T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const entry of entries) {
    const norm = normalizeAnswer(entry.answer);
    const letters = lettersOnly(norm);
    if (letters.length < MIN_TERM_LENGTH || letters.length > MAX_TERM_LENGTH) continue;
    if (seen.has(letters)) continue;
    seen.add(letters);
    result.push(entry);
  }
  return result;
}

/** Picks up to `count` eligible, unique terms, optionally seeded for determinism. */
export function pickTerms<T extends TermGuessEntry>(
  entries: readonly T[],
  count: number = ROUND_SIZE,
  seed?: string,
): T[] {
  const pool = eligibleTerms(entries);
  if (count <= 0 || pool.length === 0) return [];
  const rng = seed !== undefined ? seededRandom(seed) : Math.random;
  return shuffleWith(rng, pool).slice(0, Math.min(count, pool.length));
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Hides occurrences of the term inside its definition, replacing them with "____".
 * Matches case-insensitively on word boundaries, allowing spaces/hyphens between words
 * and simple plural suffixes (s / es).
 */
export function maskDefinition(definition: string, term: string): string {
  const normalized = normalizeAnswer(term);
  if (!normalized || !definition) return definition;

  const parts = normalized.split(/[\s-]+/).filter(Boolean).map(escapeRegex);
  if (parts.length === 0) return definition;

  const phrasePattern = parts.join('[\\s-]+');
  const pattern = new RegExp(`\\b${phrasePattern}(?:es|s)?\\b`, 'gi');
  return definition.replace(pattern, '____');
}

/** Creates the initial guessing state for a single term. */
export function createTermState<T extends TermGuessEntry>(entry: T): TermGuessState<T> {
  const normalized = normalizeAnswer(entry.answer);
  const letters = lettersOnly(normalized);
  const uniqueLetters = Array.from(new Set(letters.split('')));
  return {
    entry,
    normalized,
    letters,
    uniqueLetters,
    guessed: [],
    misses: 0,
    hintsUsed: 0,
    status: 'playing',
  };
}

/** Applies a single A–Z letter guess. Invalid, duplicate, or post-game guesses are no-ops. */
export function applyGuess<T extends TermGuessEntry>(
  state: TermGuessState<T>,
  rawLetter: string,
): TermGuessState<T> {
  if (state.status !== 'playing') return state;
  const letter = rawLetter.trim().toUpperCase();
  if (!/^[A-Z]$/.test(letter)) return state;
  if (state.guessed.includes(letter)) return state;

  const guessed = [...state.guessed, letter];
  const isHit = state.uniqueLetters.includes(letter);
  const misses = isHit ? state.misses : state.misses + 1;
  const lost = misses >= MAX_MISSES;
  const won = !lost && isHit && state.uniqueLetters.every((ch) => guessed.includes(ch));
  const status: TermStatus = lost ? 'lost' : won ? 'won' : 'playing';

  return {
    ...state,
    guessed,
    misses,
    status,
  };
}

/**
 * Reveals one unguessed letter of the term at the cost of one miss.
 * If spending the miss reaches MAX_MISSES, the term is lost.
 */
export function applyHint<T extends TermGuessEntry>(state: TermGuessState<T>): TermGuessState<T> {
  if (state.status !== 'playing') return state;
  const nextLetter = state.uniqueLetters.find((ch) => !state.guessed.includes(ch));
  if (!nextLetter) return state;

  const guessed = [...state.guessed, nextLetter];
  const misses = state.misses + 1;
  const hintsUsed = state.hintsUsed + 1;
  const lost = misses >= MAX_MISSES;
  const won = !lost && state.uniqueLetters.every((ch) => guessed.includes(ch));
  const status: TermStatus = lost ? 'lost' : won ? 'won' : 'playing';

  return {
    ...state,
    guessed,
    misses,
    hintsUsed,
    status,
  };
}

/** Splits the normalized answer into word groups of display characters. */
export function getDisplayWords(
  normalized: string,
  guessed: readonly string[],
  revealAll: boolean = false,
): DisplayChar[][] {
  if (!normalized) return [];
  const guessedSet = new Set(guessed);
  return normalized.split(' ').map((word) =>
    word.split('').map((char) => {
      const isLetter = /^[A-Z]$/.test(char);
      return {
        char,
        isLetter,
        revealed: !isLetter || revealAll || guessedSet.has(char),
      };
    }),
  );
}

/** Number of misses still available before losing the term. */
export function remainingMisses(state: Pick<TermGuessState, 'misses'>): number {
  return Math.max(0, MAX_MISSES - state.misses);
}
