import { seededRandom, shuffleWith } from './random';

export interface CrosswordEntry {
  id: string;
  answer: string;
  clue: string;
}

export interface PlacedWord extends CrosswordEntry {
  row: number;
  col: number;
  dir: 'across' | 'down';
  number: number;
}

export interface Crossword {
  width: number;
  height: number;
  words: PlacedWord[];
  /** Solution letters; null = block. */
  grid: (string | null)[][];
}

type Dir = 'across' | 'down';
interface Cell {
  letter: string;
  dirs: Dir[];
}
interface Placement {
  entry: CrosswordEntry;
  row: number;
  col: number;
  dir: Dir;
}

const VALID = /^[A-Z]{3,10}$/;
const ATTEMPTS = 40;
const key = (r: number, c: number) => `${r},${c}`;
const step = (dir: Dir): [number, number] => (dir === 'across' ? [0, 1] : [1, 0]);

class Board {
  cells = new Map<string, Cell>();
  placed: Placement[] = [];
  minR = 0;
  maxR = -1;
  minC = 0;
  maxC = -1;

  get(r: number, c: number) {
    return this.cells.get(key(r, c));
  }

  /** Number of crossings if the word fits legally here, or -1. */
  fit(answer: string, row: number, col: number, dir: Dir, maxSize: number): number {
    const [dr, dc] = step(dir);
    const len = answer.length;
    // the cells just before and after the word must be empty
    if (this.get(row - dr, col - dc) || this.get(row + dr * len, col + dc * len)) return -1;

    let crossings = 0;
    for (let i = 0; i < len; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      const cell = this.get(r, c);
      if (cell) {
        if (cell.letter !== answer[i] || cell.dirs.includes(dir)) return -1;
        crossings++;
      } else {
        // a new letter may not touch a parallel neighbour (would form unintended words)
        const [pr, pc] = dir === 'across' ? [1, 0] : [0, 1];
        if (this.get(r + pr, c + pc) || this.get(r - pr, c - pc)) return -1;
      }
    }
    if (this.placed.length > 0 && crossings === 0) return -1;

    const endR = row + dr * (len - 1);
    const endC = col + dc * (len - 1);
    const h = Math.max(this.maxR, endR) - Math.min(this.minR, row) + 1;
    const w = Math.max(this.maxC, endC) - Math.min(this.minC, col) + 1;
    if (this.placed.length > 0 && (h > maxSize || w > maxSize)) return -1;
    if (len > maxSize) return -1;
    return crossings;
  }

  place(p: Placement) {
    const [dr, dc] = step(p.dir);
    for (let i = 0; i < p.entry.answer.length; i++) {
      const r = p.row + dr * i;
      const c = p.col + dc * i;
      const cell = this.get(r, c);
      if (cell) cell.dirs.push(p.dir);
      else this.cells.set(key(r, c), { letter: p.entry.answer[i], dirs: [p.dir] });
    }
    const endR = p.row + dr * (p.entry.answer.length - 1);
    const endC = p.col + dc * (p.entry.answer.length - 1);
    if (this.placed.length === 0) {
      [this.minR, this.maxR, this.minC, this.maxC] = [p.row, endR, p.col, endC];
    } else {
      this.minR = Math.min(this.minR, p.row);
      this.maxR = Math.max(this.maxR, endR);
      this.minC = Math.min(this.minC, p.col);
      this.maxC = Math.max(this.maxC, endC);
    }
    this.placed.push(p);
  }

  /** All legal crossing placements for a word, best (most crossings) first. */
  candidates(entry: CrosswordEntry, maxSize: number): { p: Placement; crossings: number }[] {
    const out: { p: Placement; crossings: number }[] = [];
    for (const [k, cell] of this.cells) {
      const [r, c] = k.split(',').map(Number);
      for (let i = 0; i < entry.answer.length; i++) {
        if (entry.answer[i] !== cell.letter) continue;
        for (const dir of ['across', 'down'] as Dir[]) {
          if (cell.dirs.includes(dir)) continue;
          const [dr, dc] = step(dir);
          const row = r - dr * i;
          const col = c - dc * i;
          const crossings = this.fit(entry.answer, row, col, dir, maxSize);
          if (crossings > 0) out.push({ p: { entry, row, col, dir }, crossings });
        }
      }
    }
    return out;
  }
}

function attempt(entries: CrosswordEntry[], rng: () => number, maxWords: number, maxSize: number): Board {
  // longer words first, with a random tie-break so attempts differ
  const order = shuffleWith(rng, entries).sort((a, b) => b.answer.length - a.answer.length);
  const board = new Board();
  const [first, ...rest] = order;
  board.place({ entry: first, row: 0, col: 0, dir: rng() < 0.5 ? 'across' : 'down' });

  let pending = rest;
  let progress = true;
  while (progress && board.placed.length < maxWords) {
    progress = false;
    const skipped: CrosswordEntry[] = [];
    for (const entry of pending) {
      if (board.placed.length >= maxWords) break;
      const cands = board.candidates(entry, maxSize);
      if (cands.length === 0) {
        skipped.push(entry);
        continue;
      }
      const top = Math.max(...cands.map((x) => x.crossings));
      const best = cands.filter((x) => x.crossings === top);
      board.place(best[Math.floor(rng() * best.length)].p);
      progress = true;
    }
    pending = skipped;
  }
  return board;
}

function toCrossword(board: Board): Crossword {
  const height = board.maxR - board.minR + 1;
  const width = board.maxC - board.minC + 1;
  const grid: (string | null)[][] = Array.from({ length: height }, () => Array<string | null>(width).fill(null));
  for (const [k, cell] of board.cells) {
    const [r, c] = k.split(',').map(Number);
    grid[r - board.minR][c - board.minC] = cell.letter;
  }
  const words = board.placed.map((p) => ({ ...p.entry, row: p.row - board.minR, col: p.col - board.minC, dir: p.dir, number: 0 }));
  const starts = [...new Set(words.map((w) => key(w.row, w.col)))]
    .map((k) => k.split(',').map(Number))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const numberOf = new Map(starts.map(([r, c], i) => [key(r, c), i + 1]));
  for (const w of words) w.number = numberOf.get(key(w.row, w.col))!;
  words.sort((a, b) => a.number - b.number || (a.dir === 'across' ? -1 : 1));
  return { width, height, words, grid };
}

/**
 * Builds a connected crossword from the entries. Deterministic for a given seed.
 * Tries several layouts and keeps the one with the most words (then the smallest area).
 */
export function generateCrossword(
  entries: CrosswordEntry[],
  seed: string,
  opts: { minWords?: number; maxWords?: number; maxSize?: number } = {},
): Crossword {
  // opts.minWords is advisory: the best layout found is returned even when it is smaller.
  const { maxWords = 10, maxSize = 13 } = opts;
  const valid = entries.filter((e, i, all) => VALID.test(e.answer) && all.findIndex((x) => x.answer === e.answer) === i);
  if (valid.length === 0) return { width: 0, height: 0, words: [], grid: [] };

  const rng = seededRandom(`crossword:${seed}`);
  let best: Board | null = null;
  for (let i = 0; i < ATTEMPTS; i++) {
    const board = attempt(valid, rng, maxWords, maxSize);
    const area = (b: Board) => (b.maxR - b.minR + 1) * (b.maxC - b.minC + 1);
    if (!best || board.placed.length > best.placed.length || (board.placed.length === best.placed.length && area(board) < area(best))) {
      best = board;
    }
    if (best.placed.length >= Math.min(maxWords, valid.length) && i >= 5) break;
  }
  return toCrossword(best!);
}

/**
 * Counts words answered and solved by the player in an unfinished crossword, for `round_exit`.
 * Excludes words whose every letter was revealed via coin hints (`hintedCells`) and words
 * already solved/filled before this session (`initialLetters`, e.g. restored from sessionStorage).
 */
export function crosswordExitCounts(
  puzzle: Crossword,
  letters: Readonly<Record<string, string>>,
  hintedCells: ReadonlySet<string>,
  initialLetters: Readonly<Record<string, string>> = {},
): { answered: number; correct: number } {
  let answered = 0;
  let correct = 0;
  for (const w of puzzle.words) {
    const cells = Array.from({ length: w.answer.length }, (_, i) =>
      w.dir === 'across' ? key(w.row, w.col + i) : key(w.row + i, w.col),
    );
    if (cells.every((k) => hintedCells.has(k))) continue;

    const solved = cells.every((k, i) => letters[k] === w.answer[i]);
    const wasSolved = cells.every((k, i) => initialLetters[k] === w.answer[i]);
    if (solved) {
      if (!wasSolved) {
        correct += 1;
        answered += 1;
      }
      continue;
    }

    const filled = cells.every((k) => Boolean(letters[k]));
    const wasFilled = cells.every((k) => Boolean(initialLetters[k]));
    if (filled && !wasFilled) {
      answered += 1;
    }
  }
  return { answered, correct };
}
