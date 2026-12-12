import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Award,
  CheckCircle2,
  Lightbulb,
  Scale,
  Target,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { CoinBalance } from '../../components/play/HintBar';
import { GameReview } from '../../components/play/GameReview';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { FreeQuestionsHint } from '../../components/plan/FreeQuestionsHint';
import { JOURNAL_ENTRIES, type JournalEntryItem, type JournalLine } from '../../data/journalEntries';
import {
  accountBank,
  checkJournalEntry,
  filterJournalPool,
  formatEntrySummary,
  formatPeso,
  journalTotals,
  scoreJournalRound,
  type JournalCheckResult,
} from '../../game/journal';
import { HINTS } from '../../game/coins';
import type { ReviewItem } from '../../game/review';
import { BADGES } from '../../game/badges';
import type { Mission } from '../../game/missions';
import { useCoins } from '../../hooks/useCoins';
import { CoinIcon } from '../../components/play/CoinIcon';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import { cn, shuffleArray } from '../../lib/utils';

type Phase = 'setup' | 'play' | 'done';
type Side = 'debit' | 'credit';

interface DraftLine {
  account: string;
  side: Side;
  amountText: string;
}

const ROUND_SIZE = 5;

function parseAmount(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function toJournalLines(drafts: readonly DraftLine[]): JournalLine[] {
  return drafts.map((d) => ({
    account: d.account,
    side: d.side,
    amount: parseAmount(d.amountText),
  }));
}

export const JournalBuilder: React.FC = () => {
  const navigate = useNavigate();
  const { subject, query } = usePlayFilters();
  const { record } = useGameProgress();
  const { coins, spend } = useCoins();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();

  const pool = useMemo(() => filterJournalPool(JOURNAL_ENTRIES, subject), [subject]);
  const filterLabel = subject === 'FAR' || subject === 'AFAR' ? subject : 'FAR & AFAR';

  const [phase, setPhase] = useState<Phase>('setup');
  const [hitLimit, setHitLimit] = useState(false);
  const [entries, setEntries] = useState<JournalEntryItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [chips, setChips] = useState<string[]>([]);
  const [activeSide, setActiveSide] = useState<Side>('debit');
  const [draftLines, setDraftLines] = useState<DraftLine[]>([]);
  const [hintLine, setHintLine] = useState<JournalLine | null>(null);
  const [result, setResult] = useState<JournalCheckResult | null>(null);
  const [outcomes, setOutcomes] = useState<boolean[]>([]);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const [xp, setXp] = useState(0);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [badges, setBadges] = useState<string[]>([]);

  const startedAt = useRef(0);
  const initialRemainingRef = useRef(remainingQuestions);
  const loggedRef = useRef(false);
  const recordedRef = useRef(false);

  const correctCount = useMemo(() => outcomes.filter(Boolean).length, [outcomes]);

  const recordExit = (count: number, correct: number) => {
    if (recordedRef.current || count <= 0) return;
    recordedRef.current = true;
    record({ type: 'round_exit', game: 'journal', answered: count, correct });
  };

  const logRunActivity = (count: number, correct: number) => {
    if (loggedRef.current || count <= 0) return;
    loggedRef.current = true;
    recordStudyActivity({
      questionsAnswered: count,
      correct,
      seconds: (Date.now() - startedAt.current) / 1000,
    });
  };

  const exit = () => {
    if (phase === 'play') {
      recordExit(outcomes.length, correctCount);
      logRunActivity(review.length, correctCount);
    }
    navigate(`/play${query}`);
  };

  const prepareTransaction = (entry: JournalEntryItem) => {
    setChips(shuffleArray(accountBank(entry)));
    setActiveSide('debit');
    setDraftLines([]);
    setHintLine(null);
    setResult(null);
  };

  const startRound = () => {
    if (phase === 'play') recordExit(outcomes.length, correctCount);
    const freshRemaining = remainingFreeQuestions(readDailyActivity());
    if (!isPro && freshRemaining <= 0) {
      setHitLimit(true);
      return;
    }
    const picked = shuffleArray(pool).slice(0, Math.min(ROUND_SIZE, pool.length));
    if (picked.length === 0) return;

    initialRemainingRef.current = freshRemaining;
    loggedRef.current = false;
    recordedRef.current = false;
    setHitLimit(false);
    setEntries(picked);
    setIdx(0);
    setOutcomes([]);
    setReview([]);
    setXp(0);
    setMissions([]);
    setBadges([]);
    startedAt.current = Date.now();
    prepareTransaction(picked[0]);
    setPhase('play');
  };

  const placedAccounts = useMemo(() => new Set(draftLines.map((l) => l.account)), [draftLines]);
  const availableChips = useMemo(() => chips.filter((c) => !placedAccounts.has(c)), [chips, placedAccounts]);
  const debitDrafts = useMemo(() => draftLines.filter((l) => l.side === 'debit'), [draftLines]);
  const creditDrafts = useMemo(() => draftLines.filter((l) => l.side === 'credit'), [draftLines]);
  const liveTotals = useMemo(() => journalTotals(toJournalLines(draftLines)), [draftLines]);
  const currentEntry = entries[idx];
  const nextHintTarget = useMemo(() => {
    if (!currentEntry || result) return null;
    return (
      currentEntry.lines.find((exp) => {
        const match = draftLines.find((d) => d.account === exp.account);
        return !match || match.side !== exp.side || Math.abs(parseAmount(match.amountText) - exp.amount) >= 0.005;
      }) ?? null
    );
  }, [currentEntry, draftLines, result]);

  const hintPrice = HINTS.clue.price;
  const canAffordHint = coins >= hintPrice;

  const revealOneLine = () => {
    if (result || hintLine || !nextHintTarget) return;
    if (!spend(hintPrice)) return;
    setHintLine(nextHintTarget);
    setDraftLines((prev) => {
      const exists = prev.some((l) => l.account === nextHintTarget.account);
      if (exists) {
        return prev.map((l) =>
          l.account === nextHintTarget.account
            ? { account: nextHintTarget.account, side: nextHintTarget.side, amountText: String(nextHintTarget.amount) }
            : l,
        );
      }
      return [
        ...prev,
        { account: nextHintTarget.account, side: nextHintTarget.side, amountText: String(nextHintTarget.amount) },
      ];
    });
  };

  const addChip = (account: string) => {
    if (result || placedAccounts.has(account)) return;
    setDraftLines((prev) => [...prev, { account, side: activeSide, amountText: '' }]);
  };

  const updateAmount = (account: string, value: string) => {
    if (result) return;
    const sanitized = value.replace(/[^0-9.,]/g, '');
    setDraftLines((prev) => prev.map((l) => (l.account === account ? { ...l, amountText: sanitized } : l)));
  };

  const swapSide = (account: string) => {
    if (result) return;
    setDraftLines((prev) =>
      prev.map((l) => (l.account === account ? { ...l, side: l.side === 'debit' ? 'credit' : 'debit' } : l)),
    );
  };

  const removeLine = (account: string) => {
    if (result) return;
    setDraftLines((prev) => prev.filter((l) => l.account !== account));
  };

  const postEntry = () => {
    if (result) return;
    const entry = entries[idx];
    const submitted = toJournalLines(draftLines);
    const check = checkJournalEntry(submitted, entry.lines);
    setResult(check);
    setOutcomes((prev) => [...prev, check.correct]);
    setReview((prev) => [
      ...prev,
      {
        id: entry.id,
        prompt: entry.prompt,
        correct: check.correct,
        yourAnswer: formatEntrySummary(submitted),
        correctAnswer: formatEntrySummary(entry.lines),
        explanation: entry.explanation,
        tag: `${entry.subject} · ${entry.topic}`,
      },
    ]);
  };

  const next = () => {
    if (idx < entries.length - 1) {
      if (!isPro && idx + 1 >= initialRemainingRef.current) {
        recordExit(outcomes.length, correctCount);
        logRunActivity(idx + 1, correctCount);
        setHitLimit(true);
        return;
      }
      const nextIdx = idx + 1;
      setIdx(nextIdx);
      prepareTransaction(entries[nextIdx]);
      return;
    }

    const total = entries.length;
    const finalCorrect = outcomes.filter(Boolean).length;
    if (!recordedRef.current) {
      recordedRef.current = true;
      const r = record({ type: 'puzzle_complete', game: 'journal', correct: finalCorrect, total });
      setXp(r.xpGained);
      setMissions(r.completedMissions);
      setBadges(r.newBadges);
    }
    logRunActivity(total, finalCorrect);
    setPhase('done');
  };

  if (!isPro && (hitLimit || (phase === 'setup' && remainingQuestions <= 0))) {
    return (
      <PageWrapper>
        <UpgradePrompt
          variant="modal"
          title="Daily question limit reached"
          message={`You've answered all ${dailyLimit} free questions for today — resets at midnight, or unlock unlimited practice with Pro.`}
        />
      </PageWrapper>
    );
  }

  if (phase === 'setup') {
    const roundLength = Math.min(ROUND_SIZE, pool.length);
    return (
      <PageWrapper>
        <GameHeader title="Journal Entry Builder" onExit={exit} right={<CoinBalance coins={coins} />} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
            <Scale className="w-6 h-6" aria-hidden />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
              Build balanced PFRS entries
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Tap accounts into Debit or Credit, enter the peso amounts, and post {roundLength} transactions.{' '}
              {pool.length} {filterLabel} entries available.
            </p>
          </div>
          <div className="pt-1">
            <Button variant="accent" fullWidth onClick={startRound}>
              Start round ({roundLength} entries)
            </Button>
          </div>
          <FreeQuestionsHint />
        </Card>
      </PageWrapper>
    );
  }

  if (phase === 'done') {
    const summary = scoreJournalRound(outcomes);
    const badgeNames = badges.map((id) => BADGES.find((b) => b.id === id)?.name ?? id);
    return (
      <PageWrapper>
        <GameHeader title="Round complete" onExit={exit} right={<CoinBalance coins={coins} />} />
        <Card className="p-6 max-w-lg mx-auto text-center space-y-4">
          <p className="font-display font-bold text-4xl text-slate-900 dark:text-slate-50">
            {summary.correct}/{summary.total}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            entries posted accurately · {summary.accuracy}% accuracy
          </p>
          <p className="font-display font-bold text-xl text-blue-600 dark:text-blue-400">+{xp} XP</p>
          {missions.length > 0 && (
            <ul className="text-sm text-left space-y-1">
              {missions.map((m) => (
                <li key={m.id} className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <Target className="w-4 h-4 text-blue-600 shrink-0" aria-hidden />
                  Mission complete: {m.label}
                </li>
              ))}
            </ul>
          )}
          {badgeNames.length > 0 && (
            <ul className="text-sm text-left space-y-1">
              {badgeNames.map((n) => (
                <li key={n} className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <Award className="w-4 h-4 text-blue-600 shrink-0" aria-hidden />
                  New badge: {n}
                </li>
              ))}
            </ul>
          )}
          <GameReview items={review} title="Review your journal entries" />
          <div className="flex justify-center gap-3 pt-2">
            <Button variant="accent" onClick={startRound}>
              Play again
            </Button>
            <Button variant="secondary" onClick={exit}>
              Back to Play
            </Button>
          </div>
        </Card>
      </PageWrapper>
    );
  }

  const current = entries[idx];
  const canPost = !result && draftLines.length > 0 && (liveTotals.debit > 0 || liveTotals.credit > 0);
  const diff = Math.abs(liveTotals.debit - liveTotals.credit);
  const expectedDebits = current.lines.filter((l) => l.side === 'debit');
  const expectedCredits = current.lines.filter((l) => l.side === 'credit');
  const expectedTotals = journalTotals(current.lines);

  const renderColumn = (side: Side, lines: DraftLine[]) => {
    const isActive = activeSide === side && !result;
    const isDebit = side === 'debit';
    return (
      <div
        className={cn(
          'rounded-2xl border p-3.5 transition-colors bg-slate-50/70 dark:bg-slate-900/60',
          isActive
            ? 'border-blue-500 ring-1 ring-blue-500/30 bg-blue-50/30 dark:bg-blue-950/20'
            : 'border-slate-200 dark:border-slate-800',
        )}
      >
        <button
          type="button"
          onClick={() => !result && setActiveSide(side)}
          disabled={Boolean(result)}
          className="w-full flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-200 dark:border-slate-800 text-left disabled:cursor-default"
        >
          <span className="flex items-center gap-2">
            <span
              className={cn(
                'text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md',
                isDebit
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
              )}
            >
              {isDebit ? 'Debit (Dr)' : 'Credit (Cr)'}
            </span>
            {isActive && (
              <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                Adding here
              </span>
            )}
          </span>
          <span className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100">
            {formatPeso(isDebit ? liveTotals.debit : liveTotals.credit)}
          </span>
        </button>

        {lines.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">
            {result
              ? `No ${side} lines posted.`
              : `Select ${isDebit ? 'Debit' : 'Credit'} and tap an account chip above.`}
          </p>
        ) : (
          <ul className="space-y-2.5">
            {lines.map((line) => (
              <li
                key={line.account}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                    {line.account}
                  </span>
                  {!result && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => swapSide(line.account)}
                        title={`Move to ${isDebit ? 'Credit' : 'Debit'}`}
                        aria-label={`Move ${line.account} to ${isDebit ? 'Credit' : 'Debit'}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-slate-800"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLine(line.account)}
                        title="Remove account"
                        aria-label={`Remove ${line.account}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-red-400 dark:hover:bg-slate-800"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden />
                      </button>
                    </div>
                  )}
                </div>
                <label className="relative block">
                  <span className="sr-only">Amount for {line.account}</span>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 dark:text-slate-500"
                  >
                    ₱
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={Boolean(result)}
                    value={line.amountText}
                    onChange={(e) => updateAmount(line.account, e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[40px] pl-7 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-75"
                  />
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <PageWrapper>
      <div className="max-w-3xl w-full mx-auto space-y-4">
        <GameHeader
          title="Journal Entry Builder"
          onExit={exit}
          right={
            <>
              <CoinBalance coins={coins} />
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {idx + 1}/{entries.length}
              </span>
            </>
          }
        />

        {/* Transaction Prompt */}
        <Card className="p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                {current.subject}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {current.topic}
              </span>
            </div>
            {!result && (
              <Button
                size="sm"
                variant="secondary"
                onClick={revealOneLine}
                disabled={Boolean(hintLine) || !nextHintTarget || !canAffordHint}
                title={
                  !canAffordHint
                    ? `Needs ${hintPrice} coins. Answer questions to earn more.`
                    : hintLine
                      ? 'Hint already used on this transaction'
                      : !nextHintTarget
                        ? 'All required lines are already filled in'
                        : `Fill in one correct line (${hintPrice} coins)`
                }
              >
                <Lightbulb className="w-3.5 h-3.5 mr-1" aria-hidden />
                Reveal 1 line
                <span className="ml-1 inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400">
                  <CoinIcon className="w-3.5 h-3.5" />
                  {hintPrice}
                </span>
              </Button>
            )}
          </div>
          <p className="text-base font-medium text-slate-900 dark:text-slate-50 leading-relaxed">
            {current.prompt}
          </p>
          {hintLine && !result && (
            <p className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <Lightbulb className="inline w-3.5 h-3.5 mr-1 -mt-0.5" aria-hidden />
              Hint added: {hintLine.side === 'debit' ? 'Dr' : 'Cr'} {hintLine.account} — {formatPeso(hintLine.amount)}
            </p>
          )}
        </Card>

        {/* Column Selector & Account Chip Bank */}
        {!result && (
          <Card className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                1. Choose column, then tap accounts
              </span>
              <div
                role="radiogroup"
                aria-label="Target column"
                className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1"
              >
                {(['debit', 'credit'] as const).map((side) => {
                  const active = activeSide === side;
                  return (
                    <button
                      key={side}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setActiveSide(side)}
                      className={cn(
                        'min-h-[34px] px-3.5 py-1 rounded-lg text-xs font-bold transition-colors',
                        active
                          ? side === 'debit'
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white',
                      )}
                    >
                      {side === 'debit' ? 'Debit (Dr)' : 'Credit (Cr)'}
                    </button>
                  );
                })}
              </div>
            </div>

            {availableChips.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                All account chips placed. Remove a line below to return it here.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {availableChips.map((account) => (
                  <button
                    key={account}
                    type="button"
                    onClick={() => addChip(account)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:border-blue-400 dark:hover:bg-blue-950/30 active:scale-[0.98] transition-all text-left"
                  >
                    + {account}
                  </button>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Debit & Credit Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {renderColumn('debit', debitDrafts)}
          {renderColumn('credit', creditDrafts)}
        </div>

        {/* Live Totals & Post Action */}
        <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">
              Debits:{' '}
              <strong className="tabular-nums text-slate-900 dark:text-slate-50">
                {formatPeso(liveTotals.debit)}
              </strong>
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              Credits:{' '}
              <strong className="tabular-nums text-slate-900 dark:text-slate-50">
                {formatPeso(liveTotals.credit)}
              </strong>
            </span>
            {liveTotals.balanced ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/40 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden />
                Balanced
              </span>
            ) : liveTotals.debit > 0 || liveTotals.credit > 0 ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-full">
                Diff: {formatPeso(diff)}
              </span>
            ) : null}
          </div>

          {!result && (
            <div className="flex items-center gap-2 shrink-0">
              {draftLines.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDraftLines([])}
                  aria-label="Clear entry"
                >
                  <Trash2 className="w-4 h-4 mr-1" aria-hidden />
                  Clear
                </Button>
              )}
              <Button type="button" variant="accent" disabled={!canPost} onClick={postEntry}>
                Post entry
              </Button>
            </div>
          )}
        </Card>

        {/* Feedback & Correct Entry */}
        {result && (
          <Card
            borderType={result.correct ? 'success' : 'danger'}
            className={cn(
              'p-5 space-y-4',
              result.correct
                ? 'bg-green-50/50 dark:bg-green-950/20'
                : 'bg-red-50/50 dark:bg-red-950/20',
            )}
          >
            <div className="flex items-start gap-2.5">
              {result.correct ? (
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" aria-hidden />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden />
              )}
              <div>
                <p
                  className={cn(
                    'font-display font-bold text-base',
                    result.correct
                      ? 'text-green-800 dark:text-green-300'
                      : 'text-red-800 dark:text-red-300',
                  )}
                >
                  {result.correct ? 'Correct entry posted!' : 'Not quite right'}
                </p>
                {!result.correct && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {!result.balanced
                      ? 'Your entry did not balance (total debits must equal total credits).'
                      : `Matched ${result.matchedCount} of ${result.expectedCount} required lines.`}
                  </p>
                )}
              </div>
            </div>

            {/* Official Journal Entry Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50">
                    <th className="py-2 px-3 text-left font-semibold">Account Title</th>
                    <th className="py-2 px-3 text-right font-semibold">Debit</th>
                    <th className="py-2 px-3 text-right font-semibold">Credit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {expectedDebits.map((l) => (
                    <tr key={`dr-${l.account}`}>
                      <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-50">
                        {l.account}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums font-semibold text-slate-900 dark:text-slate-50">
                        {formatPeso(l.amount)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-400">—</td>
                    </tr>
                  ))}
                  {expectedCredits.map((l) => (
                    <tr key={`cr-${l.account}`}>
                      <td className="py-2 pl-7 pr-3 font-medium text-slate-800 dark:text-slate-200">
                        {l.account}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-400">—</td>
                      <td className="py-2 px-3 text-right tabular-nums font-semibold text-slate-900 dark:text-slate-50">
                        {formatPeso(l.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 font-bold text-slate-900 dark:text-slate-50">
                    <td className="py-2 px-3 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Total
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums">{formatPeso(expectedTotals.debit)}</td>
                    <td className="py-2 px-3 text-right tabular-nums">{formatPeso(expectedTotals.credit)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {current.explanation}
            </p>

            <div className="flex justify-end">
              <Button variant="accent" onClick={next} autoFocus>
                {idx < entries.length - 1 ? 'Next transaction' : 'See results'}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </PageWrapper>
  );
};

export default JournalBuilder;
