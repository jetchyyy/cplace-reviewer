import type { JournalEntryItem, JournalLine } from '../data/journalEntries';
import { XP_PUZZLE_CORRECT } from './xp';

export type { JournalEntryItem, JournalLine };

export interface JournalTotals {
  debit: number;
  credit: number;
  balanced: boolean;
}

export interface JournalCheckResult {
  correct: boolean;
  balanced: boolean;
  debitTotal: number;
  creditTotal: number;
  matchedCount: number;
  expectedCount: number;
  missingLines: JournalLine[];
  extraLines: JournalLine[];
}

export interface JournalRoundScore {
  correct: number;
  total: number;
  accuracy: number;
  xp: number;
}

const AMOUNT_EPSILON = 0.005;

function normalizeAccount(account: string): string {
  return account.trim().toLowerCase();
}

function isValidAmount(amount: number): boolean {
  return typeof amount === 'number' && Number.isFinite(amount) && amount > 0;
}

/** Computes debit and credit totals and whether the entry is balanced (debits = credits > 0). */
export function journalTotals(lines: readonly JournalLine[]): JournalTotals {
  let debit = 0;
  let credit = 0;
  for (const line of lines) {
    if (!isValidAmount(line.amount)) continue;
    if (line.side === 'debit') debit += line.amount;
    else credit += line.amount;
  }
  const balanced = debit > 0 && Math.abs(debit - credit) < AMOUNT_EPSILON;
  return { debit, credit, balanced };
}

/**
 * Checks a submitted journal entry against the answer key.
 * Order-insensitive: every line's account, side, and amount must match 1-to-1.
 */
export function checkJournalEntry(
  submitted: readonly JournalLine[],
  expected: readonly JournalLine[],
): JournalCheckResult {
  const { debit: debitTotal, credit: creditTotal, balanced } = journalTotals(submitted);
  const matchedExpected = new Array<boolean>(expected.length).fill(false);
  const extraLines: JournalLine[] = [];
  let matchedCount = 0;

  for (const sub of submitted) {
    const subAcc = normalizeAccount(sub.account);
    const matchIdx = expected.findIndex(
      (exp, i) =>
        !matchedExpected[i] &&
        exp.side === sub.side &&
        normalizeAccount(exp.account) === subAcc &&
        isValidAmount(sub.amount) &&
        Math.abs(exp.amount - sub.amount) < AMOUNT_EPSILON,
    );
    if (matchIdx >= 0) {
      matchedExpected[matchIdx] = true;
      matchedCount += 1;
    } else {
      extraLines.push(sub);
    }
  }

  const missingLines = expected.filter((_, i) => !matchedExpected[i]);
  const correct = balanced && missingLines.length === 0 && extraLines.length === 0 && expected.length > 0;

  return {
    correct,
    balanced,
    debitTotal,
    creditTotal,
    matchedCount,
    expectedCount: expected.length,
    missingLines,
    extraLines,
  };
}

/** Summarizes a completed round of Journal Entry Builder. */
export function scoreJournalRound(results: readonly boolean[]): JournalRoundScore {
  const total = results.length;
  const correct = results.filter(Boolean).length;
  const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100);
  const xp = correct * XP_PUZZLE_CORRECT;
  return { correct, total, accuracy, xp };
}

/** Filters entries by subject when FAR or AFAR is selected; otherwise returns all entries. */
export function filterJournalPool(entries: readonly JournalEntryItem[], subject: string): JournalEntryItem[] {
  if (subject === 'FAR' || subject === 'AFAR') {
    return entries.filter((e) => e.subject === subject);
  }
  return [...entries];
}

/** Returns the unique account names (correct + distractors) for an entry's chip bank. */
export function accountBank(entry: JournalEntryItem): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of entry.lines) {
    if (!seen.has(line.account)) {
      seen.add(line.account);
      out.push(line.account);
    }
  }
  for (const d of entry.distractors) {
    if (!seen.has(d)) {
      seen.add(d);
      out.push(d);
    }
  }
  return out;
}

/** Formats a numeric peso amount, e.g. 120000 -> "₱120,000". */
export function formatPeso(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₱${safe.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

/** Formats a journal entry compactly for review summaries (debits first, then credits). */
export function formatEntrySummary(lines: readonly JournalLine[]): string {
  const valid = lines.filter((l) => isValidAmount(l.amount));
  if (valid.length === 0) return '(No entry posted)';
  const debits = valid.filter((l) => l.side === 'debit');
  const credits = valid.filter((l) => l.side === 'credit');
  return [...debits, ...credits]
    .map((l) => `${l.side === 'debit' ? 'Dr' : 'Cr'} ${l.account} ${formatPeso(l.amount)}`)
    .join(' · ');
}
