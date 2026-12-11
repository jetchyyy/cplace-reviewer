import { describe, it, expect } from 'vitest';
import {
  MAX_MISSES,
  applyGuess,
  applyHint,
  createTermState,
  getDisplayWords,
  isEligibleTerm,
  lettersOnly,
  maskDefinition,
  normalizeAnswer,
  pickTerms,
  remainingMisses,
  type TermGuessEntry,
} from './termGuess';

const sampleEntries: TermGuessEntry[] = [
  { id: '1', answer: 'ASSET', clue: 'Economic resource', meaning: 'A present economic resource controlled by the entity' },
  { id: '2', answer: 'EQUITY', clue: 'Residual interest', meaning: 'The residual interest in the assets after deducting liabilities' },
  { id: '3', answer: 'NET INCOME', clue: 'Bottom line profit', meaning: 'Net income is total revenue minus total expenses' },
  { id: '4', answer: 'MARK-TO-MARKET', clue: 'Fair value pricing', meaning: 'Measuring assets at current market value' },
  { id: '5', answer: 'ACCRUAL', clue: 'Recognition basis', meaning: 'Recognizing revenue and expenses when earned or incurred' },
  { id: '6', answer: 'GOODWILL', clue: 'Excess purchase price', meaning: 'Intangible asset arising from a business combination' },
  { id: '7', answer: 'VAT', clue: 'Too short (3 letters)', meaning: 'Value-added tax' },
  { id: '8', answer: 'SUPERLONGACCOUNTINGTERM', clue: 'Too long (>18 letters)', meaning: 'Over 18 letters' },
];

describe('normalizeAnswer & eligibility', () => {
  it('normalizes case, spaces, hyphens, and strips extra punctuation', () => {
    expect(normalizeAnswer('  net   income ')).toBe('NET INCOME');
    expect(normalizeAnswer('mark - to - market')).toBe('MARK-TO-MARKET');
    expect(normalizeAnswer("Owner's Equity")).toBe('OWNERS EQUITY');
  });

  it('extracts A-Z letters only', () => {
    expect(lettersOnly('NET INCOME')).toBe('NETINCOME');
    expect(lettersOnly('MARK-TO-MARKET')).toBe('MARKTOMARKET');
  });

  it('checks 4 to 18 letters-only length bounds', () => {
    expect(isEligibleTerm('VAT')).toBe(false); // 3
    expect(isEligibleTerm('CASH')).toBe(true); // 4
    expect(isEligibleTerm('ABCDEFGHIJKLMNOPQR')).toBe(true); // 18
    expect(isEligibleTerm('ABCDEFGHIJKLMNOPQRS')).toBe(false); // 19
    // 18 letters with spaces/hyphens (20 chars total) is still eligible
    expect(isEligibleTerm('ABCDEF GHIJKL-MNOPQR')).toBe(true);
  });
});

describe('pickTerms', () => {
  it('picks 5 eligible unique terms deterministically for a seed', () => {
    const a = pickTerms(sampleEntries, 5, 'seed-42');
    const b = pickTerms(sampleEntries, 5, 'seed-42');
    expect(a).toHaveLength(5);
    expect(a).toEqual(b);
    expect(a.every((e) => isEligibleTerm(e.answer))).toBe(true);
  });

  it('deduplicates entries with identical normalized letters', () => {
    const dupes: TermGuessEntry[] = [
      { id: 'a', answer: 'NET INCOME', clue: 'c1' },
      { id: 'b', answer: 'net-income', clue: 'c2' },
      { id: 'c', answer: 'ASSET', clue: 'c3' },
    ];
    const picked = pickTerms(dupes, 5, 'seed-1');
    expect(picked).toHaveLength(2);
  });
});

describe('maskDefinition', () => {
  it('hides the term case-insensitively and replaces with ____', () => {
    expect(maskDefinition('Net income is revenue minus expenses.', 'NET INCOME')).toBe(
      '____ is revenue minus expenses.',
    );
  });

  it('hides plural forms and respects word boundaries', () => {
    expect(maskDefinition('An asset or assets, not a cassette.', 'ASSET')).toBe(
      'An ____ or ____, not a cassette.',
    );
  });

  it('matches hyphenated or spaced variants of multi-word terms', () => {
    expect(maskDefinition('Under mark to market accounting, values update daily.', 'MARK-TO-MARKET')).toBe(
      'Under ____ accounting, values update daily.',
    );
  });

  it('leaves definitions untouched when the term is not present', () => {
    const def = 'A present economic resource controlled by the entity';
    expect(maskDefinition(def, 'ASSET')).toBe(def);
  });
});

describe('termGuess gameplay state', () => {
  it('wins when all unique letters of a multi-word hyphenated term are guessed', () => {
    const entry: TermGuessEntry = { id: 'm1', answer: 'CO-OP TAX', clue: 'Cooperative tax' };
    let state = createTermState(entry);
    expect(state.normalized).toBe('CO-OP TAX');
    expect(state.uniqueLetters).toEqual(['C', 'O', 'P', 'T', 'A', 'X']);

    for (const ch of ['c', 'o', 'p', 't', 'a']) {
      state = applyGuess(state, ch);
      expect(state.status).toBe('playing');
    }
    state = applyGuess(state, 'x');
    expect(state.status).toBe('won');
    expect(state.misses).toBe(0);
  });

  it('ignores duplicate guesses, non-letters, and guesses after completion', () => {
    let state = createTermState(sampleEntries[0]); // ASSET
    state = applyGuess(state, 'Z');
    expect(state.misses).toBe(1);

    // Duplicate wrong guess is a no-op
    const afterDupe = applyGuess(state, 'z');
    expect(afterDupe).toBe(state);

    // Spaces, hyphens, digits are no-ops
    expect(applyGuess(state, ' ')).toBe(state);
    expect(applyGuess(state, '-')).toBe(state);
    expect(applyGuess(state, '1')).toBe(state);

    // Win the game, then further guesses are no-ops
    state = applyGuess(state, 'A');
    state = applyGuess(state, 'S');
    state = applyGuess(state, 'E');
    state = applyGuess(state, 'T');
    expect(state.status).toBe('won');
    expect(applyGuess(state, 'Q')).toBe(state);
  });

  it('loses after 6 misses', () => {
    let state = createTermState(sampleEntries[0]); // ASSET
    const wrongLetters = ['B', 'C', 'D', 'F', 'G', 'H'];
    for (let i = 0; i < MAX_MISSES - 1; i++) {
      state = applyGuess(state, wrongLetters[i]);
      expect(state.status).toBe('playing');
      expect(state.misses).toBe(i + 1);
      expect(remainingMisses(state)).toBe(MAX_MISSES - (i + 1));
    }
    state = applyGuess(state, wrongLetters[MAX_MISSES - 1]);
    expect(state.status).toBe('lost');
    expect(state.misses).toBe(MAX_MISSES);
    expect(remainingMisses(state)).toBe(0);
  });

  it('hint reveals one unguessed letter without costing a miss', () => {
    let state = createTermState(sampleEntries[0]); // ASSET -> unique A, S, E, T
    state = applyHint(state);
    expect(state.guessed).toEqual(['A']);
    expect(state.misses).toBe(0);
    expect(state.hintsUsed).toBe(1);
    expect(state.status).toBe('playing');

    // Hinting remaining 3 letters wins with 0 misses
    state = applyHint(state);
    state = applyHint(state);
    state = applyHint(state);
    expect(state.status).toBe('won');
    expect(state.misses).toBe(0);
    expect(state.hintsUsed).toBe(4);
  });

  it('hint does not cause a loss when on the last try', () => {
    let state = createTermState(sampleEntries[0]); // ASSET
    for (const wrong of ['B', 'C', 'D', 'F', 'G']) {
      state = applyGuess(state, wrong);
    }
    expect(state.misses).toBe(5);
    state = applyHint(state);
    expect(state.misses).toBe(5);
    expect(state.hintsUsed).toBe(1);
    expect(state.status).toBe('playing');
  });

  it('formats display words with hyphens revealed and letters conditionally shown', () => {
    const words = getDisplayWords('CO-OP TAX', ['O', 'T']);
    expect(words).toHaveLength(2);
    expect(words[0]).toEqual([
      { char: 'C', isLetter: true, revealed: false },
      { char: 'O', isLetter: true, revealed: true },
      { char: '-', isLetter: false, revealed: true },
      { char: 'O', isLetter: true, revealed: true },
      { char: 'P', isLetter: true, revealed: false },
    ]);
    expect(words[1]).toEqual([
      { char: 'T', isLetter: true, revealed: true },
      { char: 'A', isLetter: true, revealed: false },
      { char: 'X', isLetter: true, revealed: false },
    ]);

    const revealed = getDisplayWords('CO-OP TAX', [], true);
    expect(revealed.flat().every((c) => c.revealed)).toBe(true);
  });
});
