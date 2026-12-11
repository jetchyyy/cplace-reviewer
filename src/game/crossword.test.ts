import { describe, it, expect } from 'vitest';
import { crosswordExitCounts, generateCrossword, type CrosswordEntry, type Crossword } from './crossword';

const words = ['AUDIT', 'ASSET', 'TAX', 'TRAIN', 'LEASE', 'EQUITY', 'REVENUE', 'VAT', 'GOODWILL', 'ACCRUAL', 'PROVISION', 'DEFERRED'];
const entries: CrosswordEntry[] = words.map((w, i) => ({ id: `e${i}`, answer: w, clue: `Clue for ${i}` }));

function cellsOf(cw: Crossword, w: Crossword['words'][number]) {
  return Array.from({ length: w.answer.length }, (_, i) => (w.dir === 'across' ? [w.row, w.col + i] : [w.row + i, w.col]));
}
const at = (cw: Crossword, r: number, c: number) => (r < 0 || c < 0 || r >= cw.height || c >= cw.width ? null : cw.grid[r][c]);

describe('generateCrossword', () => {
  const cw = generateCrossword(entries, 'seed-1');

  it('places between 6 and 10 words', () => {
    expect(cw.words.length).toBeGreaterThanOrEqual(6);
    expect(cw.words.length).toBeLessThanOrEqual(10);
  });

  it('writes every answer into the grid at its position', () => {
    for (const w of cw.words) {
      const read = cellsOf(cw, w).map(([r, c]) => at(cw, r, c)).join('');
      expect(read).toBe(w.answer);
    }
  });

  it('never lets a word run into another letter at either end', () => {
    for (const w of cw.words) {
      const [r0, c0] = w.dir === 'across' ? [w.row, w.col - 1] : [w.row - 1, w.col];
      const [r1, c1] = w.dir === 'across' ? [w.row, w.col + w.answer.length] : [w.row + w.answer.length, w.col];
      expect(at(cw, r0, c0)).toBeNull();
      expect(at(cw, r1, c1)).toBeNull();
    }
  });

  it('has no letters outside placed words and no two words of the same direction sharing a cell', () => {
    const owners = new Map<string, string[]>();
    for (const w of cw.words) for (const [r, c] of cellsOf(cw, w)) owners.set(`${r},${c}`, [...(owners.get(`${r},${c}`) ?? []), w.dir]);
    for (let r = 0; r < cw.height; r++) for (let c = 0; c < cw.width; c++) {
      const o = owners.get(`${r},${c}`);
      if (cw.grid[r][c] === null) expect(o).toBeUndefined();
      else {
        expect(o).toBeDefined();
        expect(new Set(o).size).toBe(o!.length);
      }
    }
  });

  it('connects every word after the first', () => {
    const cells = cw.words.map((w) => new Set(cellsOf(cw, w).map(([r, c]) => `${r},${c}`)));
    for (let i = 1; i < cells.length; i++) {
      expect(cells.some((other, j) => j !== i && [...cells[i]].some((k) => other.has(k)))).toBe(true);
    }
  });

  it('fits within 13 x 13', () => {
    expect(cw.width).toBeLessThanOrEqual(13);
    expect(cw.height).toBeLessThanOrEqual(13);
  });

  it('is deterministic for the same seed', () => {
    expect(generateCrossword(entries, 'seed-1')).toEqual(cw);
  });

  it('numbers clues in reading order, sharing numbers on shared starts', () => {
    const starts = [...new Set(cw.words.map((w) => `${w.row},${w.col}`))]
      .map((k) => k.split(',').map(Number))
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    starts.forEach(([r, c], i) => {
      for (const w of cw.words.filter((x) => x.row === r && x.col === c)) expect(w.number).toBe(i + 1);
    });
  });

  it('skips answers that are not 3-10 capital letters', () => {
    const out = generateCrossword([...entries, { id: 'bad1', answer: 'TWO WORDS', clue: '' }, { id: 'bad2', answer: 'AB', clue: '' }], 's');
    expect(out.words.some((w) => w.id.startsWith('bad'))).toBe(false);
  });

  it('still places two words that share a letter', () => {
    const out = generateCrossword([{ id: 'a', answer: 'AUDIT', clue: '' }, { id: 'b', answer: 'TAX', clue: '' }], 's');
    expect(out.words).toHaveLength(2);
  });

  it('keeps the layout rules for many seeds', () => {
    for (let i = 0; i < 30; i++) {
      const out = generateCrossword(entries, `s${i}`);
      expect(out.words.length).toBeGreaterThanOrEqual(6);
      for (const w of out.words) expect(cellsOf(out, w).map(([r, c]) => at(out, r, c)).join('')).toBe(w.answer);
      expect(Math.max(out.width, out.height)).toBeLessThanOrEqual(13);
    }
  });
});

describe('crosswordExitCounts', () => {
  const cw = generateCrossword(
    [
      { id: 'a', answer: 'AUDIT', clue: 'c1' },
      { id: 'b', answer: 'TAX', clue: 'c2' },
    ],
    'exit-seed',
  );
  const w0 = cw.words[0];
  const w1 = cw.words[1];
  const fillWord = (w: Crossword['words'][number], text = w.answer) => {
    const out: Record<string, string> = {};
    cellsOf(cw, w).forEach(([r, c], i) => {
      out[`${r},${c}`] = text[i];
    });
    return out;
  };

  it('returns zero when no words are filled', () => {
    expect(crosswordExitCounts(cw, {}, new Set())).toEqual({ answered: 0, correct: 0 });
  });

  it('counts a solved word without falsely counting its untouched crossing word', () => {
    expect(crosswordExitCounts(cw, fillWord(w0), new Set())).toEqual({ answered: 1, correct: 1 });
  });

  it('counts a wrong fully-filled word as answered but not correct', () => {
    const letters = { ...fillWord(w0), ...fillWord(w1, 'Z'.repeat(w1.answer.length)) };
    // Re-apply w0's crossing cell so w0 stays solved while w1 is wrong
    Object.assign(letters, fillWord(w0));
    expect(crosswordExitCounts(cw, letters, new Set())).toEqual({ answered: 2, correct: 1 });
  });

  it('excludes words whose every cell was revealed by hints, but keeps partially hinted words', () => {
    const w0Cells = cellsOf(cw, w0).map(([r, c]) => `${r},${c}`);
    expect(crosswordExitCounts(cw, fillWord(w0), new Set(w0Cells))).toEqual({ answered: 0, correct: 0 });
    expect(crosswordExitCounts(cw, fillWord(w0), new Set([w0Cells[0]]))).toEqual({ answered: 1, correct: 1 });
  });

  it('excludes words already solved in initialLetters to prevent duplicate XP on reload', () => {
    const initial = fillWord(w0);
    expect(crosswordExitCounts(cw, initial, new Set(), initial)).toEqual({ answered: 0, correct: 0 });
    expect(crosswordExitCounts(cw, { ...initial, ...fillWord(w1) }, new Set(), initial)).toEqual({ answered: 1, correct: 1 });
  });
});
