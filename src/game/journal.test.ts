import { describe, it, expect } from 'vitest';
import { JOURNAL_ENTRIES } from '../data/journalEntries';
import {
  accountBank,
  checkJournalEntry,
  filterJournalPool,
  formatEntrySummary,
  formatPeso,
  journalTotals,
  scoreJournalRound,
  type JournalLine,
} from './journal';
import { XP_PUZZLE_CORRECT } from './xp';

describe('JOURNAL_ENTRIES content integrity', () => {
  it('contains at least 30 transactions covering both FAR and AFAR', () => {
    expect(JOURNAL_ENTRIES.length).toBeGreaterThanOrEqual(30);
    const farCount = JOURNAL_ENTRIES.filter((e) => e.subject === 'FAR').length;
    const afarCount = JOURNAL_ENTRIES.filter((e) => e.subject === 'AFAR').length;
    expect(farCount).toBeGreaterThanOrEqual(5);
    expect(afarCount).toBeGreaterThanOrEqual(5);
  });

  it('has unique ids across all entries', () => {
    const ids = JOURNAL_ENTRIES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every entry balances (debits === credits > 0) and has valid structure', () => {
    for (const entry of JOURNAL_ENTRIES) {
      expect(entry.id.trim().length, `empty id`).toBeGreaterThan(0);
      expect(['FAR', 'AFAR']).toContain(entry.subject);
      expect(entry.topic.trim().length, `${entry.id} missing topic`).toBeGreaterThan(0);
      expect(entry.prompt.trim().length, `${entry.id} missing prompt`).toBeGreaterThan(0);
      expect(entry.explanation.trim().length, `${entry.id} missing explanation`).toBeGreaterThan(0);
      expect(entry.lines.length, `${entry.id} needs >= 2 lines`).toBeGreaterThanOrEqual(2);
      expect(entry.distractors.length, `${entry.id} needs distractors`).toBeGreaterThanOrEqual(1);

      const lineAccounts = new Set<string>();
      for (const line of entry.lines) {
        expect(['debit', 'credit']).toContain(line.side);
        expect(line.account.trim().length, `${entry.id} empty account`).toBeGreaterThan(0);
        expect(Number.isFinite(line.amount) && line.amount > 0, `${entry.id} invalid amount`).toBe(true);
        expect(lineAccounts.has(line.account), `${entry.id} duplicate line account ${line.account}`).toBe(false);
        lineAccounts.add(line.account);
      }

      const distractorSet = new Set<string>();
      for (const d of entry.distractors) {
        expect(d.trim().length, `${entry.id} empty distractor`).toBeGreaterThan(0);
        expect(lineAccounts.has(d), `${entry.id} distractor "${d}" overlaps answer`).toBe(false);
        expect(distractorSet.has(d), `${entry.id} duplicate distractor "${d}"`).toBe(false);
        distractorSet.add(d);
      }

      const totals = journalTotals(entry.lines);
      expect(totals.debit, `${entry.id} debit total must be > 0`).toBeGreaterThan(0);
      expect(totals.debit, `${entry.id} out of balance: Dr ${totals.debit} vs Cr ${totals.credit}`).toBe(totals.credit);
      expect(totals.balanced, `${entry.id} must balance`).toBe(true);
    }
  });
});

describe('journalTotals', () => {
  it('sums debits and credits and reports balance state', () => {
    const balanced = journalTotals([
      { account: 'Cash', side: 'debit', amount: 150000 },
      { account: 'Ordinary Share Capital', side: 'credit', amount: 100000 },
      { account: 'Share Premium', side: 'credit', amount: 50000 },
    ]);
    expect(balanced).toEqual({ debit: 150000, credit: 150000, balanced: true });

    const unbalanced = journalTotals([
      { account: 'Cash', side: 'debit', amount: 150000 },
      { account: 'Ordinary Share Capital', side: 'credit', amount: 100000 },
    ]);
    expect(unbalanced).toEqual({ debit: 150000, credit: 100000, balanced: false });

    expect(journalTotals([])).toEqual({ debit: 0, credit: 0, balanced: false });
  });
});

describe('checkJournalEntry', () => {
  const expected: JournalLine[] = [
    { account: 'Cash', side: 'debit', amount: 150000 },
    { account: 'Ordinary Share Capital', side: 'credit', amount: 100000 },
    { account: 'Share Premium', side: 'credit', amount: 50000 },
  ];

  it('accepts an exact match regardless of line order', () => {
    const submitted: JournalLine[] = [
      { account: 'Share Premium', side: 'credit', amount: 50000 },
      { account: 'Cash', side: 'debit', amount: 150000 },
      { account: 'Ordinary Share Capital', side: 'credit', amount: 100000 },
    ];
    const res = checkJournalEntry(submitted, expected);
    expect(res.correct).toBe(true);
    expect(res.balanced).toBe(true);
    expect(res.matchedCount).toBe(3);
    expect(res.missingLines).toHaveLength(0);
    expect(res.extraLines).toHaveLength(0);
  });

  it('rejects swapped debit and credit sides', () => {
    const submitted: JournalLine[] = [
      { account: 'Cash', side: 'credit', amount: 150000 },
      { account: 'Ordinary Share Capital', side: 'debit', amount: 100000 },
      { account: 'Share Premium', side: 'debit', amount: 50000 },
    ];
    const res = checkJournalEntry(submitted, expected);
    expect(res.correct).toBe(false);
    expect(res.balanced).toBe(true);
    expect(res.matchedCount).toBe(0);
    expect(res.missingLines).toHaveLength(3);
  });

  it('rejects wrong amounts even when balanced', () => {
    const submitted: JournalLine[] = [
      { account: 'Cash', side: 'debit', amount: 150000 },
      { account: 'Ordinary Share Capital', side: 'credit', amount: 120000 },
      { account: 'Share Premium', side: 'credit', amount: 30000 },
    ];
    const res = checkJournalEntry(submitted, expected);
    expect(res.correct).toBe(false);
    expect(res.balanced).toBe(true);
    expect(res.matchedCount).toBe(1);
    expect(res.missingLines).toHaveLength(2);
    expect(res.extraLines).toHaveLength(2);
  });

  it('rejects distractor accounts and missing/extra lines', () => {
    const submitted: JournalLine[] = [
      { account: 'Cash', side: 'debit', amount: 150000 },
      { account: 'Ordinary Share Capital', side: 'credit', amount: 100000 },
      { account: 'Retained Earnings', side: 'credit', amount: 50000 },
    ];
    const res = checkJournalEntry(submitted, expected);
    expect(res.correct).toBe(false);
    expect(res.matchedCount).toBe(2);
    expect(res.missingLines.map((l) => l.account)).toEqual(['Share Premium']);
    expect(res.extraLines.map((l) => l.account)).toEqual(['Retained Earnings']);
  });

  it('rejects empty or unbalanced submissions', () => {
    const empty = checkJournalEntry([], expected);
    expect(empty.correct).toBe(false);
    expect(empty.balanced).toBe(false);

    const partial = checkJournalEntry([{ account: 'Cash', side: 'debit', amount: 150000 }], expected);
    expect(partial.correct).toBe(false);
    expect(partial.balanced).toBe(false);
    expect(partial.missingLines).toHaveLength(2);
  });
});

describe('scoreJournalRound, filtering & formatting', () => {
  it('scores a round and computes XP using XP_PUZZLE_CORRECT', () => {
    expect(scoreJournalRound([true, false, true, true, false])).toEqual({
      correct: 3,
      total: 5,
      accuracy: 60,
      xp: 3 * XP_PUZZLE_CORRECT,
    });
    expect(scoreJournalRound([])).toEqual({ correct: 0, total: 0, accuracy: 0, xp: 0 });
  });

  it('filters pool for FAR/AFAR and falls back to all for other subjects', () => {
    const far = filterJournalPool(JOURNAL_ENTRIES, 'FAR');
    expect(far.every((e) => e.subject === 'FAR')).toBe(true);
    expect(far.length).toBeGreaterThan(0);

    const afar = filterJournalPool(JOURNAL_ENTRIES, 'AFAR');
    expect(afar.every((e) => e.subject === 'AFAR')).toBe(true);
    expect(afar.length).toBeGreaterThan(0);

    expect(filterJournalPool(JOURNAL_ENTRIES, 'ALL').length).toBe(JOURNAL_ENTRIES.length);
    expect(filterJournalPool(JOURNAL_ENTRIES, 'TAX').length).toBe(JOURNAL_ENTRIES.length);
  });

  it('builds unique account bank and formats peso and entry summaries', () => {
    const sample = JOURNAL_ENTRIES[0];
    const bank = accountBank(sample);
    expect(bank.length).toBe(sample.lines.length + sample.distractors.length);
    expect(new Set(bank).size).toBe(bank.length);

    expect(formatPeso(125000)).toBe('₱125,000');
    expect(formatEntrySummary(sample.lines)).toBe('Dr Cash ₱80,000 · Cr Sales Revenue ₱80,000');
    expect(formatEntrySummary([])).toBe('(No entry posted)');
  });
});
