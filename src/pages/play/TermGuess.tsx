import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, BookOpen, CheckCircle2, Lightbulb, RefreshCw, Target, XCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { CoinBalance } from '../../components/play/HintBar';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { GameReview } from '../../components/play/GameReview';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { useCoins } from '../../hooks/useCoins';
import { CoinIcon } from '../../components/play/CoinIcon';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { byTopic } from '../../lib/topics';
import { recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import { BADGES } from '../../game/badges';
import { HINTS } from '../../game/coins';
import type { Mission } from '../../game/missions';
import type { ReviewItem } from '../../game/review';
import {
  ALPHABET,
  MAX_MISSES,
  ROUND_SIZE,
  applyGuess,
  applyHint,
  createTermState,
  eligibleTerms,
  getDisplayWords,
  maskDefinition,
  pickTerms,
  type TermGuessState,
} from '../../game/termGuess';
import glossaryRaw from '../../data/glossary';
import type { GlossaryEntry } from '../../types';

const GLOSSARY = glossaryRaw as GlossaryEntry[];

interface CompletedTerm {
  state: TermGuessState<GlossaryEntry>;
}

const LedgerMeter: React.FC<{ misses: number }> = ({ misses }) => {
  const left = Math.max(0, MAX_MISSES - misses);
  const pct = (left / MAX_MISSES) * 100;
  const barColor =
    misses <= 2
      ? 'bg-emerald-500 dark:bg-emerald-400'
      : misses <= 4
        ? 'bg-amber-500 dark:bg-amber-400'
        : 'bg-red-500 dark:bg-red-400';

  return (
    <div className="space-y-2.5" aria-label={`Ledger balance: ${left} of ${MAX_MISSES} tries left`}>
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden />
          Ledger balance
        </span>
        <span
          className={`tabular-nums ${
            left <= 1
              ? 'text-red-600 dark:text-red-400'
              : left <= 3
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-700 dark:text-slate-200'
          }`}
        >
          {left} / {MAX_MISSES} tries left
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="grid grid-cols-6 gap-1.5" aria-hidden>
        {Array.from({ length: MAX_MISSES }, (_, i) => {
          const intact = i < left;
          return (
            <div
              key={i}
              className={`rounded-lg border px-1.5 py-1.5 text-center transition-colors duration-200 motion-reduce:transition-none ${
                intact
                  ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200'
                  : 'border-red-200/70 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 text-red-400 dark:text-red-500/70 line-through opacity-60'
              }`}
            >
              <div className="text-[10px] font-semibold tabular-nums leading-none">L{i + 1}</div>
              <div
                className={`mt-1 h-1 rounded-full ${
                  intact ? 'bg-blue-500/70 dark:bg-blue-400/70' : 'bg-red-300 dark:bg-red-800'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const TermGuess: React.FC = () => {
  const navigate = useNavigate();
  const { subject, topic, query, scope } = usePlayFilters();
  const { record } = useGameProgress();
  const { coins, spend } = useCoins();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();

  const [allowed] = useState(() => isPro || remainingQuestions > 0);
  const [hitLimit, setHitLimit] = useState(false);
  const blocked = !isPro && (!allowed || hitLimit);

  const pool = useMemo(
    () =>
      eligibleTerms(
        byTopic(
          GLOSSARY.filter((g) => (subject === 'ALL' ? (scope as string[]).includes(g.subjectCode) : g.subjectCode === subject)),
          topic,
        ),
      ),
    [subject, topic, scope],
  );

  const [roundSeed, setRoundSeed] = useState(() => `${Date.now()}-${Math.random()}`);
  const roundTerms = useMemo(
    () => (pool.length >= ROUND_SIZE ? pickTerms(pool, ROUND_SIZE, roundSeed) : []),
    [pool, roundSeed],
  );

  const [termIdx, setTermIdx] = useState(0);
  const [termState, setTermState] = useState<TermGuessState<GlossaryEntry> | null>(() =>
    roundTerms[0] ? createTermState(roundTerms[0]) : null,
  );
  const [completed, setCompleted] = useState<CompletedTerm[]>([]);
  const [done, setDone] = useState(false);
  const [xp, setXp] = useState(0);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const startedAt = useRef(Date.now());
  const recordedRef = useRef(false);

  // Reset when filters or roundNonce produce a new set of terms
  useEffect(() => {
    setTermIdx(0);
    setTermState(roundTerms[0] ? createTermState(roundTerms[0]) : null);
    setCompleted([]);
    setDone(false);
    setXp(0);
    setMissions([]);
    setBadges([]);
    startedAt.current = Date.now();
    recordedRef.current = false;
  }, [roundTerms]);

  const handleGuess = useCallback((letter: string) => {
    setTermState((prev) => (prev ? applyGuess(prev, letter) : prev));
  }, []);

  const hintPrice = HINTS.revealLetter.price;
  const canAffordHint = coins >= hintPrice;

  const handleHint = useCallback(() => {
    if (!termState || termState.status !== 'playing') return;
    if (!termState.uniqueLetters.some((ch) => !termState.guessed.includes(ch))) return;
    if (!spend(hintPrice)) return;
    setTermState((prev) => (prev ? applyHint(prev) : prev));
  }, [termState, spend, hintPrice]);

  const finishRound = useCallback(
    (allCompleted: CompletedTerm[]) => {
      setDone(true);
      if (recordedRef.current) return;
      recordedRef.current = true;
      const total = allCompleted.length;
      const correct = allCompleted.filter((c) => c.state.status === 'won').length;
      const res = record({ type: 'puzzle_complete', game: 'hangman', correct, total });
      setXp(res.xpGained);
      setMissions(res.completedMissions);
      setBadges(res.newBadges);
      recordStudyActivity({
        questionsAnswered: total,
        correct,
        seconds: (Date.now() - startedAt.current) / 1000,
      });
    },
    [record],
  );

  const handleNext = useCallback(() => {
    if (!termState || termState.status === 'playing') return;
    const nextCompleted = [...completed, { state: termState }];
    setCompleted(nextCompleted);

    if (termIdx + 1 < roundTerms.length) {
      const nextIdx = termIdx + 1;
      setTermIdx(nextIdx);
      setTermState(createTermState(roundTerms[nextIdx]));
    } else {
      finishRound(nextCompleted);
    }
  }, [termState, completed, termIdx, roundTerms, finishRound]);

  // Physical keyboard support (A-Z to guess, Enter to advance after term finishes)
  useEffect(() => {
    if (blocked || done || !termState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (termState.status === 'playing' && /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleGuess(e.key.toUpperCase());
      } else if (termState.status !== 'playing' && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [blocked, done, termState, handleGuess, handleNext]);

  const recordRoundExit = () => {
    if (done || recordedRef.current) return;
    const answered = completed.length + (termState && termState.status !== 'playing' ? 1 : 0);
    const correct =
      completed.filter((c) => c.state.status === 'won').length + (termState?.status === 'won' ? 1 : 0);
    if (answered <= 0) return;
    recordedRef.current = true;
    record({ type: 'round_exit', game: 'hangman', answered, correct });
  };

  const exit = () => {
    recordRoundExit();
    navigate(`/play${query}`);
  };

  const startNewRound = () => {
    recordRoundExit();
    if (!isPro && remainingFreeQuestions(readDailyActivity()) <= 0) {
      setHitLimit(true);
      return;
    }
    setRoundSeed(`${Date.now()}-${Math.random()}`);
  };

  if (blocked) {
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

  if (pool.length < ROUND_SIZE || !termState) {
    return (
      <PageWrapper>
        <GameHeader title="Term Guess" onExit={exit} />
        <NotEnoughItems what="terms" onExit={exit} />
      </PageWrapper>
    );
  }

  if (done) {
    const correctCount = completed.filter((c) => c.state.status === 'won').length;
    const totalCount = completed.length;
    const badgeNames = badges.map((id) => BADGES.find((b) => b.id === id)?.name ?? id);
    const reviewItems: ReviewItem[] = completed.map(({ state }) => {
      const fullDef = state.entry.meaning || state.entry.clue;
      const won = state.status === 'won';
      const foundCount = state.uniqueLetters.filter((ch) => state.guessed.includes(ch)).length;
      const missText = `${state.misses} miss${state.misses === 1 ? '' : 'es'}`;
      const hintText = state.hintsUsed > 0 ? `, ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}` : '';
      return {
        id: state.entry.id,
        prompt: maskDefinition(fullDef, state.entry.answer),
        correct: won,
        yourAnswer: won
          ? `${state.normalized} (${missText}${hintText})`
          : `Out of tries (${foundCount}/${state.uniqueLetters.length} letters found)`,
        correctAnswer: state.normalized,
        explanation: state.entry.reference ? `${fullDef} (${state.entry.reference})` : fullDef,
        tag: state.entry.topic ? `${state.entry.subjectCode} · ${state.entry.topic}` : state.entry.subjectCode,
      };
    });

    return (
      <PageWrapper>
        <div className="max-w-xl w-full mx-auto">
          <GameHeader title="Term Guess" onExit={exit} right={<CoinBalance coins={coins} />} />
          <Card className="p-6 text-center space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400">
              Round complete
            </p>
            <p className="font-display font-bold text-4xl text-slate-900 dark:text-slate-50 tabular-nums">
              {correctCount}/{totalCount}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {correctCount === totalCount
                ? 'Balanced to the cent! Every term solved.'
                : correctCount >= Math.ceil(totalCount / 2)
                  ? 'Solid recall — review the ones you missed below.'
                  : 'Good warmup — review the definitions and try another round.'}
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

            <GameReview title="Review the terms" items={reviewItems} />

            <div className="flex justify-center gap-3 pt-2 flex-wrap">
              <Button variant="accent" onClick={startNewRound}>
                <RefreshCw className="w-4 h-4 mr-1.5" aria-hidden />
                Play again
              </Button>
              <Button variant="secondary" onClick={exit}>
                Back to Play
              </Button>
            </div>
          </Card>
        </div>
      </PageWrapper>
    );
  }

  const isPlaying = termState.status === 'playing';
  const isWon = termState.status === 'won';
  const isLost = termState.status === 'lost';
  const fullDefinition = termState.entry.meaning || termState.entry.clue;
  const clueText = maskDefinition(fullDefinition, termState.entry.answer);
  const displayWords = getDisplayWords(termState.normalized, termState.guessed, !isPlaying);
  const solvedSoFar = completed.filter((c) => c.state.status === 'won').length + (isWon ? 1 : 0);

  return (
    <PageWrapper>
      <div className="max-w-2xl w-full mx-auto">
        <GameHeader
          title="Term Guess"
          onExit={exit}
          right={
            <>
              <CoinBalance coins={coins} />
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 tabular-nums">
                Solved {solvedSoFar}
              </span>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {termIdx + 1}/{roundTerms.length}
              </span>
            </>
          }
        />

        <div className="space-y-4">
          <Card className="p-4 sm:p-5 space-y-4">
            {/* Subject & topic tag + Hint action */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  {termState.entry.subjectCode}
                </span>
                {termState.entry.topic && (
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px] sm:max-w-sm" title={termState.entry.topic}>
                    {termState.entry.topic}
                  </span>
                )}
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleHint}
                disabled={!isPlaying || !canAffordHint}
                title={canAffordHint ? `Reveal one letter (${hintPrice} coins)` : `Needs ${hintPrice} coins. Answer questions to earn more.`}
              >
                <Lightbulb className="w-4 h-4 mr-1" aria-hidden />
                {HINTS.revealLetter.label}
                <span className="ml-1.5 inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400">
                  <CoinIcon className="w-3.5 h-3.5" />
                  {hintPrice}
                </span>
              </Button>
            </div>

            {/* Friendly ledger balance meter */}
            <LedgerMeter misses={termState.misses} />

            {/* Definition clue */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-3.5 sm:p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1">
                Definition clue
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-100">
                {clueText}
              </p>
            </div>

            {/* Word tiles */}
            <div
              className="py-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-3"
              aria-live="polite"
              aria-label={`Term to guess, ${termState.letters.length} letters`}
            >
              {displayWords.map((wordChars, wIdx) => (
                <div key={wIdx} className="inline-flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
                  {wordChars.map((cell, cIdx) => {
                    if (!cell.isLetter) {
                      return (
                        <span
                          key={cIdx}
                          className="w-4 sm:w-5 text-center font-display font-bold text-lg sm:text-xl text-slate-400 dark:text-slate-500 select-none"
                          aria-hidden
                        >
                          {cell.char}
                        </span>
                      );
                    }
                    const wasGuessed = termState.guessed.includes(cell.char);
                    const missedReveal = isLost && !wasGuessed;
                    return (
                      <span
                        key={cIdx}
                        className={`inline-flex items-center justify-center w-8 h-10 sm:w-10 sm:h-12 rounded-lg border-2 font-display font-bold text-lg sm:text-xl select-none transition-colors duration-150 motion-reduce:transition-none ${
                          missedReveal
                            ? 'border-red-400 bg-red-50 text-red-700 dark:border-red-500/70 dark:bg-red-950/40 dark:text-red-300'
                            : isWon
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500/70 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : cell.revealed
                                ? 'border-blue-500 bg-blue-50/70 text-slate-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-slate-50'
                                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-transparent'
                        }`}
                      >
                        {cell.revealed ? cell.char : '_'}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </Card>

          {/* Post-term reveal banner */}
          {!isPlaying && (
            <Card
              className="p-4 sm:p-5 space-y-3"
              borderType={isWon ? 'success' : 'danger'}
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="space-y-1 min-w-0 flex-1">
                  <p
                    className={`flex items-center gap-1.5 text-sm font-bold ${
                      isWon ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {isWon ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" aria-hidden />
                    )}
                    {isWon ? 'Term solved!' : 'Out of tries'}
                  </p>
                  <p className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
                    {termState.normalized}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {fullDefinition}
                  </p>
                  {termState.entry.reference && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Reference: {termState.entry.reference}
                    </p>
                  )}
                </div>
                <Button variant="accent" onClick={handleNext} autoFocus>
                  {termIdx + 1 < roundTerms.length ? 'Next term' : 'See results'}
                </Button>
              </div>
            </Card>
          )}

          {/* On-screen A–Z keyboard (44px tap targets) */}
          <Card className="p-3 sm:p-4">
            <div
              className="flex flex-wrap justify-center gap-1.5"
              role="group"
              aria-label="Letter keyboard"
            >
              {ALPHABET.map((letter) => {
                const isGuessed = termState.guessed.includes(letter);
                const isHit = isGuessed && termState.uniqueLetters.includes(letter);
                const isMiss = isGuessed && !isHit;
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={isGuessed || !isPlaying}
                    onClick={() => handleGuess(letter)}
                    aria-label={`Guess letter ${letter}${isHit ? ', correct' : isMiss ? ', incorrect' : ''}`}
                    className={`w-11 h-11 rounded-xl border text-sm font-bold flex items-center justify-center select-none transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isHit
                        ? 'border-emerald-500/60 bg-emerald-50 text-emerald-700 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-300 cursor-default'
                        : isMiss
                          ? 'border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-500 cursor-default'
                          : isPlaying
                            ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-slate-800 active:scale-95 motion-reduce:active:scale-100'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-400 dark:text-slate-600 cursor-default'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-center text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block">
              Tip: You can also type A–Z on your keyboard{!isPlaying ? ' · Press Enter to continue' : ''}.
            </p>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};

export default TermGuess;
