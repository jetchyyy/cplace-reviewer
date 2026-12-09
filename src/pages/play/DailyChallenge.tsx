import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, Calendar, Check, Clock, Flame, Share2, Target, Trophy } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { GameQuestion } from '../../components/play/GameQuestion';
import { GameReview } from '../../components/play/GameReview';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { FreeQuestionsHint } from '../../components/plan/FreeQuestionsHint';
import type { ReviewItem } from '../../game/review';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { getPool, subjectOf } from '../../data/questionBank';
import { logMistake, recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import { BADGES } from '../../game/badges';
import type { Mission } from '../../game/missions';
import { dateKey } from '../../game/random';
import {
  DAILY_LENGTH,
  dailyQuestions,
  dailyStreak,
  formatCountdown,
  formatShareText,
  msUntilMidnight,
} from '../../game/daily';
import type { Question } from '../../types';

type Phase = 'setup' | 'play' | 'done';

const STRIP_KEY_PREFIX = 'cpa-daily-strip:';

function readSavedStrip(date: string, expectedLength: number): boolean[] | null {
  try {
    const raw = window.localStorage.getItem(`${STRIP_KEY_PREFIX}${date}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === expectedLength && parsed.every((v) => typeof v === 'boolean')) {
      return parsed;
    }
  } catch {
    // storage unavailable or malformed
  }
  return null;
}

function saveStrip(date: string, strip: boolean[]): void {
  try {
    window.localStorage.setItem(`${STRIP_KEY_PREFIX}${date}`, JSON.stringify(strip));
  } catch {
    // storage full or blocked
  }
}

export const DailyChallenge: React.FC = () => {
  const navigate = useNavigate();
  const { query, scope } = usePlayFilters();
  const { progress, record } = useGameProgress();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();

  const [today, setToday] = useState<string>(() => dateKey());
  const pool = useMemo(() => getPool('ALL', 'all', null, scope), [scope]);
  const todaysSet = useMemo(() => dailyQuestions(today, pool), [today, pool]);

  const [phase, setPhase] = useState<Phase>('setup');
  const [hitLimit, setHitLimit] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [xp, setXp] = useState(0);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const [countdownMs, setCountdownMs] = useState<number>(() => msUntilMidnight());
  const [copied, setCopied] = useState(false);

  const startedAt = useRef(0);
  const initialRemainingRef = useRef(remainingQuestions);
  const loggedRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  const savedScore = progress.best[`daily:${today}`];
  const alreadyCompleted = savedScore !== undefined;
  const showResult = phase === 'done' || (phase !== 'play' && alreadyCompleted);
  const streak = useMemo(() => dailyStreak(progress.best, today), [progress.best, today]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showResult) return;
    setCountdownMs(msUntilMidnight());
    const timer = window.setInterval(() => {
      const current = dateKey();
      if (current !== today) {
        setToday(current);
        setPhase('setup');
        setReview([]);
        setResults([]);
        return;
      }
      setCountdownMs(msUntilMidnight());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [showResult, today]);

  const logRunActivity = (count: number, correct: number) => {
    if (loggedRef.current || count <= 0) return;
    loggedRef.current = true;
    recordStudyActivity({ questionsAnswered: count, correct, seconds: (Date.now() - startedAt.current) / 1000 });
  };

  const exit = () => {
    if (phase === 'play') logRunActivity(review.length, correctCount);
    navigate(`/play${query}`);
  };

  const absorb = (r: { xpGained: number; completedMissions: Mission[]; newBadges: string[] }) => {
    setXp((v) => v + r.xpGained);
    if (r.completedMissions.length) setMissions((m) => [...m, ...r.completedMissions]);
    if (r.newBadges.length) setBadges((b) => [...b, ...r.newBadges]);
  };

  const start = () => {
    if (alreadyCompleted) return;
    const freshRemaining = remainingFreeQuestions(readDailyActivity());
    if (!isPro && freshRemaining <= 0) {
      setHitLimit(true);
      return;
    }
    initialRemainingRef.current = freshRemaining;
    loggedRef.current = false;
    setHitLimit(false);
    setQuestions(todaysSet);
    setIdx(0);
    setAnswered(false);
    setCombo(0);
    setCorrectCount(0);
    setResults([]);
    setXp(0);
    setMissions([]);
    setBadges([]);
    startedAt.current = Date.now();
    setReview([]);
    setPhase('play');
  };

  const onAnswered = (correct: boolean, chosenIdx: number) => {
    const q = questions[idx];
    setReview((r) => [
      ...r,
      {
        id: q.id,
        prompt: q.question,
        correct,
        yourAnswer: q.options[chosenIdx],
        correctAnswer: q.options[q.answer],
        explanation: q.explanation,
        tag: q.topic,
      },
    ]);
    const nextCombo = correct ? combo + 1 : 0;
    setCombo(nextCombo);
    setResults((prev) => [...prev, correct]);
    if (correct) setCorrectCount((c) => c + 1);
    else logMistake({ questionId: q.id, subjectCode: subjectOf(q.id), userAnswer: chosenIdx });
    absorb(
      record({
        type: 'answer',
        subject: subjectOf(q.id),
        category: q.category ?? 'theory',
        correct,
        combo: nextCombo,
        source: 'daily',
      }),
    );
    setAnswered(true);
  };

  const next = () => {
    if (idx < questions.length - 1) {
      if (!isPro && idx + 1 >= initialRemainingRef.current) {
        logRunActivity(idx + 1, correctCount);
        setHitLimit(true);
        return;
      }
      setIdx(idx + 1);
      setAnswered(false);
      return;
    }
    saveStrip(today, results);
    absorb(record({ type: 'daily_complete', date: today, score: correctCount, total: questions.length }));
    logRunActivity(questions.length, correctCount);
    setPhase('done');
  };

  if (!showResult && !isPro && (hitLimit || (phase === 'setup' && remainingQuestions <= 0))) {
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

  if (!showResult && todaysSet.length === 0) {
    return (
      <PageWrapper>
        <GameHeader title="Daily Challenge" onExit={exit} />
        <NotEnoughItems what="questions" onExit={exit} />
      </PageWrapper>
    );
  }

  if (showResult) {
    const total = questions.length > 0 ? questions.length : Math.min(DAILY_LENGTH, Math.max(todaysSet.length, DAILY_LENGTH));
    const displayScore = phase === 'done' ? correctCount : (savedScore ?? 0);
    const savedStrip = phase === 'done' ? results : readSavedStrip(today, total);
    const strip =
      savedStrip && savedStrip.length === total
        ? savedStrip
        : Array.from({ length: total }, (_, i) => i < displayScore);
    const badgeNames = badges.map((id) => BADGES.find((b) => b.id === id)?.name ?? id);

    const share = async () => {
      const text = formatShareText(today, displayScore, total, strip);
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({ text });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
      } catch {
        // clipboard unavailable
      }
    };

    return (
      <PageWrapper>
        <GameHeader title="Daily Challenge" onExit={exit} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Calendar className="w-3.5 h-3.5" aria-hidden />
            {today}
          </div>

          <div>
            <p className="font-display font-bold text-4xl text-slate-900 dark:text-slate-50 tabular-nums">
              {displayScore}/{total}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {phase === 'done' ? "Today's challenge complete" : "You've already completed today's challenge"}
            </p>
          </div>

          <div
            role="list"
            aria-label="Question results"
            className="flex items-center justify-center gap-2"
          >
            {strip.map((ok, i) => (
              <div
                key={i}
                role="listitem"
                aria-label={`Question ${i + 1}: ${ok ? 'correct' : 'incorrect'}`}
                className={`w-9 h-9 rounded-lg border transition-colors ${
                  ok
                    ? 'bg-green-500 border-green-600 dark:bg-green-500 dark:border-green-400'
                    : 'bg-red-500 border-red-600 dark:bg-red-500 dark:border-red-400'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
              <Flame className="w-4 h-4" aria-hidden />
              {streak} {streak === 1 ? 'day' : 'days'} daily streak
            </span>
          </div>

          {phase === 'done' && xp > 0 && (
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

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-4 py-3">
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
              Next challenge in
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 font-display font-bold text-lg text-slate-900 dark:text-slate-50 tabular-nums">
              <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden />
              {formatCountdown(countdownMs)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-2.5">
            <Button variant="accent" onClick={share} className="gap-2">
              {copied ? <Check className="w-4 h-4" aria-hidden /> : <Share2 className="w-4 h-4" aria-hidden />}
              {copied ? 'Copied!' : 'Share result'}
            </Button>
            <Link
              to="/leaderboard?board=daily"
              className="inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 px-5 py-2.5 text-sm h-11 bg-slate-900 hover:bg-slate-800 text-slate-50 dark:bg-blue-500 dark:hover:bg-blue-400 dark:text-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900"
            >
              <Trophy className="w-4 h-4" aria-hidden />
              Today&apos;s leaderboard
            </Link>
          </div>

          {review.length > 0 && <GameReview items={review} />}

          <div className="pt-1">
            <Button variant="secondary" onClick={exit}>
              Back to Play
            </Button>
          </div>
        </Card>
      </PageWrapper>
    );
  }

  if (phase === 'setup') {
    return (
      <PageWrapper>
        <GameHeader title="Daily Challenge" onExit={exit} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Calendar className="w-3.5 h-3.5" aria-hidden />
            {today}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Everyone on your track gets the same {todaysSet.length} questions today, including at least one problem item. One attempt per day.
          </p>
          {streak > 0 && (
            <p className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400">
              <Flame className="w-4 h-4" aria-hidden />
              {streak} {streak === 1 ? 'day' : 'days'} daily streak
            </p>
          )}
          <div className="pt-1 flex justify-center">
            <Button variant="accent" onClick={start}>
              Start today&apos;s challenge
            </Button>
          </div>
          <FreeQuestionsHint className="mt-2" />
        </Card>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="max-w-3xl w-full mx-auto">
        <GameHeader
          title="Daily Challenge"
          onExit={exit}
          right={
            <>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400" aria-label={`Combo ${combo}`}>
                <Flame className="w-4 h-4" aria-hidden />x{combo}
              </span>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {idx + 1}/{questions.length}
              </span>
            </>
          }
        />
        <GameQuestion question={questions[idx]} onAnswered={onAnswered} />
        {answered && (
          <div className="flex justify-end mt-4">
            <Button variant="accent" onClick={next} autoFocus>
              {idx < questions.length - 1 ? 'Next question' : 'See results'}
            </Button>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default DailyChallenge;
