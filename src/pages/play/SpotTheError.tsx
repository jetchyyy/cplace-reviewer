import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Award, CheckCircle2, Lightbulb, Search, Sparkles, Target, Wrench, XCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { CoinBalance } from '../../components/play/HintBar';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { GameReview } from '../../components/play/GameReview';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { FreeQuestionsHint } from '../../components/plan/FreeQuestionsHint';
import { SPOT_THE_ERROR_PUZZLES, type SpotErrorPuzzle } from '../../data/spotTheError';
import {
  buildSpotRound,
  filterPuzzlesBySubject,
  formatPeso,
  scoreSpotAttempt,
  SPOT_MAX_TRIES,
  SPOT_ROUND_SIZE,
  type SpotScoreBreakdown,
} from '../../game/spotError';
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

type Phase = 'setup' | 'play' | 'done';

const SUBJECT_BADGE: Record<SpotErrorPuzzle['subject'], string> = {
  FAR: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  AFAR: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  AUD: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  MAS: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
};

function formatLineSummary(puzzle: SpotErrorPuzzle, index: number): string {
  const line = puzzle.lines[index];
  if (!line) return '';
  const detail = line.amount !== undefined ? ` — ${formatPeso(line.amount)}` : line.note ? ` — ${line.note}` : '';
  return `Line ${index + 1}: ${line.label}${detail}`;
}

export const SpotTheError: React.FC = () => {
  const navigate = useNavigate();
  const { subject, query } = usePlayFilters();
  const { record } = useGameProgress();
  const { coins, spend } = useCoins();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();

  const pool = useMemo(() => filterPuzzlesBySubject(SPOT_THE_ERROR_PUZZLES, subject), [subject]);
  const isFilteredToSubject = subject !== 'ALL' && pool.every((p) => p.subject === subject);

  const [phase, setPhase] = useState<Phase>('setup');
  const [hitLimit, setHitLimit] = useState(false);
  const [puzzles, setPuzzles] = useState<SpotErrorPuzzle[]>([]);
  const [idx, setIdx] = useState(0);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [hintRange, setHintRange] = useState<[number, number] | null>(null);
  const [resolved, setResolved] = useState(false);
  const [foundOnTry, setFoundOnTry] = useState<number | null>(null);
  const [lastScore, setLastScore] = useState<SpotScoreBreakdown | null>(null);

  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [xp, setXp] = useState(0);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [review, setReview] = useState<ReviewItem[]>([]);

  const roundStartedAt = useRef(0);
  const puzzleStartedAt = useRef(0);
  const initialRemainingRef = useRef(remainingQuestions);
  const loggedRef = useRef(false);
  const recordedRef = useRef(false);

  const recordExit = (count: number, correct: number) => {
    if (recordedRef.current || count <= 0) return;
    recordedRef.current = true;
    record({ type: 'round_exit', game: 'spot', answered: count, correct });
  };

  const logRunActivity = (count: number, correct: number) => {
    if (loggedRef.current || count <= 0) return;
    loggedRef.current = true;
    recordStudyActivity({
      questionsAnswered: count,
      correct,
      seconds: (Date.now() - roundStartedAt.current) / 1000,
    });
  };

  const exit = () => {
    if (phase === 'play') {
      recordExit(review.length, correctCount);
      logRunActivity(review.length, correctCount);
    }
    navigate(`/play${query}`);
  };

  const absorb = (r: { xpGained: number; completedMissions: Mission[]; newBadges: string[] }) => {
    setXp((v) => v + r.xpGained);
    if (r.completedMissions.length) setMissions((m) => [...m, ...r.completedMissions]);
    if (r.newBadges.length) setBadges((b) => [...b, ...r.newBadges]);
  };

  const start = () => {
    if (phase === 'play') recordExit(review.length, correctCount);
    const freshRemaining = remainingFreeQuestions(readDailyActivity());
    if (!isPro && freshRemaining <= 0) {
      setHitLimit(true);
      return;
    }
    const round = buildSpotRound(SPOT_THE_ERROR_PUZZLES, subject, SPOT_ROUND_SIZE);
    if (round.length === 0) return;

    initialRemainingRef.current = freshRemaining;
    loggedRef.current = false;
    recordedRef.current = false;
    setHitLimit(false);
    setPuzzles(round);
    setIdx(0);
    setWrongPicks([]);
    setHintRange(null);
    setResolved(false);
    setFoundOnTry(null);
    setLastScore(null);
    setScore(0);
    setCorrectCount(0);
    setXp(0);
    setMissions([]);
    setBadges([]);
    setReview([]);
    const now = Date.now();
    roundStartedAt.current = now;
    puzzleStartedAt.current = now;
    setPhase('play');
  };

  const pickLine = (lineIdx: number) => {
    const puzzle = puzzles[idx];
    if (!puzzle || resolved || wrongPicks.includes(lineIdx)) return;

    const attempt = wrongPicks.length + 1;
    const elapsedSeconds = (Date.now() - puzzleStartedAt.current) / 1000;

    if (lineIdx === puzzle.errorIndex) {
      const breakdown = scoreSpotAttempt({ correct: true, attempt, elapsedSeconds });
      setScore((s) => s + breakdown.total);
      setCorrectCount((c) => c + 1);
      setFoundOnTry(attempt);
      setLastScore(breakdown);
      setResolved(true);
      setReview((r) => [
        ...r,
        {
          id: puzzle.id,
          prompt: `${puzzle.title} (${puzzle.topic})`,
          correct: true,
          yourAnswer: formatLineSummary(puzzle, lineIdx),
          correctAnswer: formatLineSummary(puzzle, puzzle.errorIndex),
          explanation: `${puzzle.fix}\n${puzzle.explanation}`,
          tag: attempt === 1 ? `${puzzle.subject} · 1st try (+${breakdown.total} pts)` : `${puzzle.subject} · 2nd try (+${breakdown.total} pts)`,
        },
      ]);
      return;
    }

    const nextWrong = [...wrongPicks, lineIdx];
    setWrongPicks(nextWrong);

    if (nextWrong.length >= SPOT_MAX_TRIES) {
      setFoundOnTry(null);
      setLastScore({ basePoints: 0, timeBonus: 0, total: 0 });
      setResolved(true);
      setReview((r) => [
        ...r,
        {
          id: puzzle.id,
          prompt: `${puzzle.title} (${puzzle.topic})`,
          correct: false,
          yourAnswer: nextWrong.map((i) => formatLineSummary(puzzle, i)).join(' / '),
          correctAnswer: formatLineSummary(puzzle, puzzle.errorIndex),
          explanation: `${puzzle.fix}\n${puzzle.explanation}`,
          tag: puzzle.subject,
        },
      ]);
    }
  };

  const hintPrice = HINTS.clue.price;
  const canAffordHint = coins >= hintPrice;

  const useSectionHint = () => {
    const puzzle = puzzles[idx];
    if (!puzzle || resolved || hintRange) return;
    if (!spend(hintPrice)) return;
    const mid = Math.ceil(puzzle.lines.length / 2);
    const range: [number, number] =
      puzzle.errorIndex < mid ? [0, mid - 1] : [mid, puzzle.lines.length - 1];
    setHintRange(range);
  };

  const next = () => {
    if (idx < puzzles.length - 1) {
      if (!isPro && idx + 1 >= initialRemainingRef.current) {
        recordExit(review.length, correctCount);
        logRunActivity(idx + 1, correctCount);
        setHitLimit(true);
        return;
      }
      setIdx(idx + 1);
      setWrongPicks([]);
      setHintRange(null);
      setResolved(false);
      setFoundOnTry(null);
      setLastScore(null);
      puzzleStartedAt.current = Date.now();
      return;
    }

    if (!recordedRef.current) {
      recordedRef.current = true;
      absorb(record({ type: 'puzzle_complete', game: 'spot', correct: correctCount, total: puzzles.length }));
    }
    logRunActivity(puzzles.length, correctCount);
    setPhase('done');
  };

  if (!isPro && (hitLimit || (phase === 'setup' && remainingQuestions <= 0))) {
    return (
      <PageWrapper>
        <UpgradePrompt
          variant="modal"
          title="Daily question limit reached"
          message={`You've completed all ${dailyLimit} free items for today — resets at midnight, or unlock unlimited practice with Pro.`}
        />
      </PageWrapper>
    );
  }

  if (pool.length === 0) {
    return (
      <PageWrapper>
        <GameHeader title="Spot the Error" onExit={exit} />
        <NotEnoughItems what="statements" onExit={exit} />
      </PageWrapper>
    );
  }

  if (phase === 'setup') {
    const roundLength = Math.min(SPOT_ROUND_SIZE, pool.length);
    return (
      <PageWrapper>
        <GameHeader title="Spot the Error" onExit={exit} right={<CoinBalance coins={coins} />} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" aria-hidden />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
              Audit the ledger. Catch the mistake.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Each statement has <span className="font-semibold text-slate-800 dark:text-slate-100">exactly one wrong line</span> — a miscalculation, wrong sign, misclassified item, or mismatched audit procedure.
            </p>
          </div>
          <ul className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5 text-left space-y-1.5">
            <li>• {roundLength} puzzles per round ({isFilteredToSubject ? `${subject} only` : 'FAR, AFAR, AUD & MAS'})</li>
            <li>• 2 tries per statement: full points on try 1, half on try 2</li>
            <li>• Faster catches earn a speed bonus</li>
          </ul>
          <div className="pt-1">
            <Button variant="accent" fullWidth onClick={start}>
              Start {roundLength}-puzzle round
            </Button>
          </div>
          <FreeQuestionsHint />
        </Card>
      </PageWrapper>
    );
  }

  if (phase === 'done') {
    const badgeNames = badges.map((id) => BADGES.find((b) => b.id === id)?.name ?? id);
    return (
      <PageWrapper>
        <GameHeader title="Round complete" onExit={exit} right={<CoinBalance coins={coins} />} />
        <Card className="p-6 max-w-lg mx-auto text-center space-y-4">
          <div>
            <p className="font-display font-bold text-4xl text-slate-900 dark:text-slate-50 tabular-nums">
              {score.toLocaleString('en-PH')} <span className="text-lg font-semibold text-slate-500 dark:text-slate-400">pts</span>
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
              {correctCount}/{puzzles.length} errors spotted
            </p>
          </div>
          {xp > 0 && (
            <p className="font-display font-bold text-xl text-blue-600 dark:text-blue-400">+{xp} XP</p>
          )}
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
          <GameReview items={review} title="Review statements" />
          <div className="flex justify-center gap-3 pt-2">
            <Button variant="accent" onClick={start}>Play again</Button>
            <Button variant="secondary" onClick={exit}>Back to Play</Button>
          </div>
        </Card>
      </PageWrapper>
    );
  }

  const puzzle = puzzles[idx];
  const triesLeft = SPOT_MAX_TRIES - wrongPicks.length;
  const hasAmounts = puzzle.lines.some((l) => l.amount !== undefined);

  return (
    <PageWrapper>
      <div className="max-w-3xl w-full mx-auto space-y-4">
        <GameHeader
          title="Spot the Error"
          onExit={exit}
          right={
            <>
              <CoinBalance coins={coins} />
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden />
                {score.toLocaleString('en-PH')}<span className="hidden sm:inline"> pts</span>
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {idx + 1}/{puzzles.length}
              </span>
            </>
          }
        />

        <Card className="overflow-hidden">
          {/* Statement Header */}
          <div className="px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${SUBJECT_BADGE[puzzle.subject]}`}>
                  {puzzle.subject}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {puzzle.topic}
                </span>
              </div>
              {!resolved && (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={useSectionHint}
                    disabled={Boolean(hintRange) || !canAffordHint}
                    title={
                      !canAffordHint
                        ? `Needs ${hintPrice} coins. Answer questions to earn more.`
                        : hintRange
                          ? 'Hint already used on this statement'
                          : `Highlight which section has the error (${hintPrice} coins)`
                    }
                  >
                    <Lightbulb className="w-3.5 h-3.5 mr-1" aria-hidden />
                    Show section
                    <span className="ml-1 inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400">
                      <CoinIcon className="w-3.5 h-3.5" />
                      {hintPrice}
                    </span>
                  </Button>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full tabular-nums ${
                      triesLeft === 1
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {triesLeft} {triesLeft === 1 ? 'try' : 'tries'} left
                  </span>
                </div>
              )}
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
              {puzzle.title}
            </h2>
            {!resolved && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {wrongPicks.length === 0
                  ? 'Tap the single line that contains an error.'
                  : 'Not that line — look closely and try once more.'}
              </p>
            )}
            {hintRange && !resolved && (
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <Lightbulb className="inline w-3.5 h-3.5 mr-1 -mt-0.5" aria-hidden />
                Hint: The error is in Lines {hintRange[0] + 1}–{hintRange[1] + 1}.
              </p>
            )}
          </div>

          {/* Ledger Column Headers */}
          <div className="grid grid-cols-[1fr_auto] gap-3 px-4 sm:px-6 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
            <span>Line Item</span>
            <span className="text-right">{hasAmounts ? 'Amount' : 'Ref'}</span>
          </div>

          {/* Ledger Lines */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {puzzle.lines.map((line, i) => {
              const isError = i === puzzle.errorIndex;
              const wasWrongPick = wrongPicks.includes(i);
              const isFoundLine = resolved && isError && foundOnTry !== null;
              const isMissedErrorLine = resolved && isError && foundOnTry === null;
              const inHintRange = !resolved && hintRange !== null && i >= hintRange[0] && i <= hintRange[1];
              const outsideHintRange = !resolved && hintRange !== null && !inHintRange;

              let rowClass =
                'bg-white dark:bg-slate-900 hover:bg-blue-50/60 dark:hover:bg-blue-950/30 text-slate-800 dark:text-slate-100 cursor-pointer';
              if (isFoundLine) {
                rowClass =
                  'bg-green-50 dark:bg-green-950/30 text-green-950 dark:text-green-100 ring-1 ring-inset ring-green-500/40 cursor-default';
              } else if (isMissedErrorLine) {
                rowClass =
                  'bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100 ring-1 ring-inset ring-amber-500/50 cursor-default';
              } else if (wasWrongPick) {
                rowClass =
                  'bg-red-50/70 dark:bg-red-950/25 text-slate-500 dark:text-slate-400 line-through decoration-red-400/70 cursor-not-allowed';
              } else if (resolved) {
                rowClass = 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 cursor-default';
              } else if (inHintRange) {
                rowClass =
                  'bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-50 dark:hover:bg-amber-950/35 text-slate-900 dark:text-slate-50 border-l-4 border-l-amber-400 dark:border-l-amber-500 cursor-pointer';
              } else if (outsideHintRange) {
                rowClass =
                  'bg-white dark:bg-slate-900 hover:bg-blue-50/60 dark:hover:bg-blue-950/30 text-slate-500 dark:text-slate-400 opacity-55 cursor-pointer';
              }

              const isTotalLike = i === puzzle.lines.length - 1 && line.amount !== undefined;

              return (
                <button
                  key={`${puzzle.id}-${i}`}
                  type="button"
                  disabled={resolved || wasWrongPick}
                  onClick={() => pickLine(i)}
                  className={`w-full text-left px-4 sm:px-6 py-3.5 min-h-[52px] grid grid-cols-[1fr_auto] items-center gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${rowClass}`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="mt-0.5 text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums w-5 shrink-0">
                      {i + 1}.
                    </span>
                    <div className="min-w-0">
                      <span className={`block text-sm leading-snug ${isTotalLike ? 'font-semibold' : 'font-medium'}`}>
                        {line.label}
                      </span>
                      {line.note && line.amount !== undefined && (
                        <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {line.note}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    {line.amount !== undefined ? (
                      <span
                        className={`font-mono text-sm sm:text-[15px] text-right tabular-nums ${
                          isTotalLike ? 'font-bold border-t border-b-2 border-slate-300 dark:border-slate-600 py-0.5' : 'font-medium'
                        } ${line.amount < 0 ? 'text-slate-600 dark:text-slate-300' : ''}`}
                      >
                        {formatPeso(line.amount)}
                      </span>
                    ) : line.note ? (
                      <span className="font-mono text-xs sm:text-sm text-right tabular-nums text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                        {line.note}
                      </span>
                    ) : null}

                    {isFoundLine && <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" aria-label="Correct error line" />}
                    {isMissedErrorLine && <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-label="Actual error line" />}
                    {wasWrongPick && <XCircle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0" aria-label="Incorrect pick" />}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Explanation & Fix Reveal */}
        {resolved && (
          <Card
            borderType={foundOnTry !== null ? 'success' : 'danger'}
            className="p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className={`flex items-center gap-2 text-sm font-bold ${
                  foundOnTry !== null
                    ? 'text-green-700 dark:text-green-400'
                    : 'text-red-700 dark:text-red-400'
                }`}
              >
                {foundOnTry !== null ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden />
                    {foundOnTry === 1 ? 'Spotted on the 1st try!' : 'Spotted on the 2nd try!'}
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden />
                    Out of tries — Line {puzzle.errorIndex + 1} was the error
                  </>
                )}
              </p>
              {lastScore && lastScore.total > 0 && (
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-full tabular-nums">
                  +{lastScore.total} pts
                  {lastScore.timeBonus > 0 ? ` (${lastScore.basePoints} + ${lastScore.timeBonus} speed)` : ''}
                </span>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-3 flex items-start gap-2.5">
              <Wrench className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden />
              <div className="text-sm">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Fix: </span>
                <span className="text-slate-700 dark:text-slate-200">{puzzle.fix}</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {puzzle.explanation}
            </p>

            <div className="flex justify-end pt-1">
              <Button variant="accent" onClick={next} autoFocus>
                {idx < puzzles.length - 1 ? 'Next statement' : 'See results'}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </PageWrapper>
  );
};

export default SpotTheError;
