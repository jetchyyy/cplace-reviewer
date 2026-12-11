import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Timer, XCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { byTopic } from '../../lib/topics';
import { GameReview } from '../../components/play/GameReview';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { FreeQuestionsHint } from '../../components/plan/FreeQuestionsHint';
import type { ReviewItem } from '../../game/review';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { shuffleWith } from '../../game/random';
import { recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import lightningRaw from '../../data/lightning';
import type { LightningItem } from '../../types';

const ITEMS = lightningRaw as LightningItem[];
const ROUND_MS = 60_000;
const FEEDBACK_MS = 1500;

type Phase = 'ready' | 'play' | 'done';

export const Lightning: React.FC = () => {
  const navigate = useNavigate();
  const { subject, topic, query, scope, matches } = usePlayFilters();
  const { progress, record } = useGameProgress();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const pool = useMemo(() => byTopic(ITEMS.filter((i) => matches(i.subjectCode)), topic), [subject, topic, scope]);

  const [phase, setPhase] = useState<Phase>('ready');
  const [hitLimit, setHitLimit] = useState(false);
  const [deck, setDeck] = useState<LightningItem[]>([]);
  const [pos, setPos] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [feedback, setFeedback] = useState<null | { correct: boolean; item: LightningItem }>(null);
  const [remaining, setRemaining] = useState(ROUND_MS);
  const [xp, setXp] = useState(0);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const lastTick = useRef(0);
  const finishedRef = useRef(false);
  const remainingRef = useRef(ROUND_MS);
  const initialRemainingRef = useRef(remainingQuestions);
  const feedbackTimerRef = useRef<number | null>(null);

  remainingRef.current = remaining;

  useEffect(() => () => {
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
  }, []);

  const exit = () => {
    if (phase === 'play' && !finishedRef.current && answered > 0) {
      finishedRef.current = true;
      record({ type: 'round_exit', game: 'lightning', answered, correct: score });
      recordStudyActivity({ questionsAnswered: answered, correct: score, seconds: (ROUND_MS - remainingRef.current) / 1000 });
    }
    navigate(`/play${query}`);
  };
  const best = progress.best[`lightning:${subject}`];

  const finish = useCallback(
    (finalScore: number, finalAnswered: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setPhase('done');
      const r = record({ type: 'lightning_complete', subject, score: finalScore });
      setXp(r.xpGained);
      recordStudyActivity({ questionsAnswered: finalAnswered, correct: finalScore, seconds: (ROUND_MS - remainingRef.current) / 1000 });
    },
    [record, subject],
  );

  // countdown that pauses while the tab is hidden
  useEffect(() => {
    if (phase !== 'play' || hitLimit) return;
    lastTick.current = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      const delta = document.hidden ? 0 : now - lastTick.current;
      lastTick.current = now;
      setRemaining((r) => Math.max(0, r - delta));
    }, 100);
    return () => clearInterval(t);
  }, [phase, hitLimit]);

  useEffect(() => {
    if (phase === 'play' && !hitLimit && remaining === 0) finish(score, answered);
  }, [remaining, phase, hitLimit, finish, score, answered]);

  const start = () => {
    const freshRemaining = remainingFreeQuestions(readDailyActivity());
    if (!isPro && freshRemaining <= 0) {
      setHitLimit(true);
      return;
    }
    initialRemainingRef.current = freshRemaining;
    setHitLimit(false);
    setDeck(shuffleWith(Math.random, pool));
    setPos(0);
    setScore(0);
    setAnswered(0);
    setFeedback(null);
    setRemaining(ROUND_MS);
    setXp(0);
    finishedRef.current = false;
    setReview([]);
    setPhase('play');
  };

  const answer = (saidTrue: boolean) => {
    if (phase !== 'play' || feedback || hitLimit) return;
    const item = deck[pos];
    const correct = saidTrue === item.isTrue;
    const nextScore = score + (correct ? 1 : 0);
    const nextAnswered = answered + 1;
    setScore(nextScore);
    setAnswered(nextAnswered);
    setFeedback({ correct, item });
    setReview((r) => [...r, { id: item.id, prompt: item.statement, correct, yourAnswer: saidTrue ? 'True' : 'False', correctAnswer: item.isTrue ? 'True' : 'False', explanation: item.correction, tag: item.subjectCode }]);
    feedbackTimerRef.current = window.setTimeout(() => {
      feedbackTimerRef.current = null;
      setFeedback(null);
      if (finishedRef.current) return;
      if (pos + 1 >= deck.length) finish(nextScore, nextAnswered);
      else if (!isPro && nextAnswered >= initialRemainingRef.current) {
        finishedRef.current = true;
        record({ type: 'round_exit', game: 'lightning', answered: nextAnswered, correct: nextScore });
        recordStudyActivity({ questionsAnswered: nextAnswered, correct: nextScore, seconds: (ROUND_MS - remainingRef.current) / 1000 });
        setHitLimit(true);
      } else setPos((p) => p + 1);
    }, correct ? 450 : FEEDBACK_MS);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'play' || hitLimit) return;
      const k = e.key.toLowerCase();
      if (k === 't' || e.key === 'ArrowRight') answer(true);
      else if (k === 'f' || e.key === 'ArrowLeft') answer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!isPro && (hitLimit || (phase === 'ready' && remainingQuestions <= 0))) {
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

  const secs = Math.ceil(remaining / 1000);
  const timer = (
    <span
      className={`inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${secs <= 10 && phase === 'play' ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-300'}`}
      aria-label={`${secs} seconds left`}
    >
      <Timer className="w-4 h-4" aria-hidden />{secs}s
    </span>
  );

  if (pool.length === 0) {
    return (
      <PageWrapper>
        <GameHeader title="Lightning" onExit={exit} />
        <NotEnoughItems what="statements" onExit={exit} />
      </PageWrapper>
    );
  }

  if (phase === 'ready') {
    return (
      <PageWrapper>
        <GameHeader title="Lightning" onExit={exit} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            60 seconds. Decide if each statement is true or false. Wrong answers show the rule, then you keep going.
          </p>
          {best !== undefined && <p className="text-sm text-slate-500 dark:text-slate-400">Your best: {best}</p>}
          <p className="text-xs text-slate-500 dark:text-slate-400">Keys: T or → for True, F or ← for False.</p>
          <div>
            <Button variant="accent" onClick={start} disabled={pool.length === 0}>Start</Button>
          </div>
          <FreeQuestionsHint />
        </Card>
      </PageWrapper>
    );
  }

  if (phase === 'done') {
    return (
      <PageWrapper>
        <GameHeader title="Lightning" onExit={exit} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-3">
          <p className="font-display font-bold text-4xl text-slate-900 dark:text-slate-50">{score}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">correct out of {answered}{best !== undefined ? ` · best ${Math.max(best, score)}` : ''}</p>
          <p className="font-display font-bold text-xl text-blue-600 dark:text-blue-400">+{xp} XP</p>
          <GameReview items={review} />
          <div className="flex justify-center gap-3 pt-2">
            <Button variant="accent" onClick={start}>Play again</Button>
            <Button variant="secondary" onClick={exit}>Back to Play</Button>
          </div>
        </Card>
      </PageWrapper>
    );
  }

  const item = deck[pos];
  return (
    <PageWrapper>
      <div className="max-w-xl w-full mx-auto">
        <GameHeader title="Lightning" onExit={exit} right={<>{timer}<span className="text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums">{score} pts</span></>} />
        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-5" aria-hidden>
          <div className="h-full bg-blue-500" style={{ width: `${(remaining / ROUND_MS) * 100}%` }} />
        </div>
        <Card className="p-6 min-h-[180px] flex flex-col justify-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">{item.subjectCode}</span>
          <p className="text-lg font-semibold leading-relaxed text-slate-900 dark:text-slate-50">{item.statement}</p>
        </Card>
        <div className="min-h-[64px] mt-3" aria-live="polite">
          {feedback && (
            <p className={`flex items-start gap-2 text-sm font-semibold ${feedback.correct ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
              {feedback.correct ? <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden /> : <XCircle className="w-5 h-5 shrink-0" aria-hidden />}
              <span>{feedback.correct ? 'Correct!' : `${feedback.item.isTrue ? 'True' : 'False'}: ${feedback.item.correction}`}</span>
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <Button variant="secondary" className="h-14 text-base" onClick={() => answer(false)} disabled={!!feedback}>False</Button>
          <Button variant="accent" className="h-14 text-base" onClick={() => answer(true)} disabled={!!feedback}>True</Button>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Lightning;
