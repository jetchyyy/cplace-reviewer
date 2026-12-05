import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle, Check, CheckCircle2, Clock, Crown, Flame, LogOut, RotateCcw, Trophy, WifiOff, XCircle,
} from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { GameHeader } from '../../../components/play/GameHeader';
import { GameQuestion } from '../../../components/play/GameQuestion';
import { GameReview } from '../../../components/play/GameReview';
import { RoomLobby } from '../../../components/play/live/RoomLobby';
import { findQuestion, subjectOf } from '../../../data/questionBank';
import type { ReviewItem } from '../../../game/review';
import { useGameProgress } from '../../../hooks/useGameProgress';
import type { RoomConnection } from '../../../hooks/useRoom';
import { logMistake, recordStudyActivity } from '../../../lib/activity';
import { ROOM_KIND_LABELS, type MpPlayer, type QuizRound, type QuizView } from '../../../shared/multiplayer';

interface QuizRoomProps { conn: RoomConnection; view: QuizView; you: string; onExit(): void }

const MEDALS = [
  'border-amber-400/50 bg-amber-50/70 dark:bg-amber-950/25',
  'border-slate-300/60 bg-slate-50 dark:bg-slate-800/70',
  'border-orange-400/40 bg-orange-50/60 dark:bg-orange-950/20',
];

function useCountdown(deadline: number | null, msLeft: (d: number | null) => number): number {
  const [tick, setTick] = useState<{ deadline: number | null; ms: number }>(() => ({ deadline, ms: msLeft(deadline) }));
  useEffect(() => {
    setTick({ deadline, ms: msLeft(deadline) });
    if (deadline === null) return;
    const id = window.setInterval(() => setTick({ deadline, ms: msLeft(deadline) }), 200);
    return () => window.clearInterval(id);
  }, [deadline, msLeft]);
  return tick.deadline === deadline ? tick.ms : msLeft(deadline);
}

const sortPlayers = (players: MpPlayer[]) =>
  [...players].sort((a, b) => b.score - a.score || b.correct - a.correct || a.name.localeCompare(b.name));

const rankOf = (sorted: MpPlayer[], id: string) => {
  const i = sorted.findIndex((p) => p.id === id);
  return i < 0 ? sorted.length : sorted.findIndex((p) => p.score === sorted[i].score) + 1;
};

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts.length >= 2 ? parts[0][0] + parts[1][0] : (parts[0]?.slice(0, 2) ?? '?')).toUpperCase();
};

const Streak: React.FC<{ n: number }> = ({ n }) =>
  n >= 2 ? (
    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums shrink-0" aria-label={`Streak ${n}`}>
      <Flame className="w-3.5 h-3.5" aria-hidden />{n}
    </span>
  ) : null;

const ScoreBar: React.FC<{ view: QuizView; sorted: MpPlayer[]; you: string }> = ({ view, sorted, you }) => {
  const me = sorted.find((p) => p.id === you);
  if (view.kind === 'battle') {
    return (
      <Card className="px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Score</span>
          <span className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 tabular-nums">{me?.score ?? 0}</span>
          <Streak n={me?.streak ?? 0} />
        </div>
        <span className="rounded-lg bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 tabular-nums shrink-0">
          Rank #{rankOf(sorted, you)} / {sorted.length}
        </span>
      </Card>
    );
  }
  const opp = view.players.find((p) => p.id !== you);
  return (
    <Card className="px-3.5 py-2.5 flex items-center justify-between gap-2">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 truncate">
          {me?.name ?? 'You'} <span className="font-normal text-slate-400">(you)</span>
        </p>
        <p className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 tabular-nums flex items-center gap-1.5">
          {me?.score ?? 0}<Streak n={me?.streak ?? 0} />
        </p>
      </div>
      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">VS</span>
      <div className="min-w-0 flex-1 text-right">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate flex items-center justify-end gap-1">
          {opp && !opp.connected && <WifiOff className="w-3 h-3 text-slate-400 shrink-0" aria-label="Reconnecting" />}
          <span className="truncate">{opp?.name ?? 'Opponent'}</span>
        </p>
        <p className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 tabular-nums flex items-center justify-end gap-1.5">
          <Streak n={opp?.streak ?? 0} />{opp?.score ?? 0}
        </p>
      </div>
    </Card>
  );
};

const AnsweredStrip: React.FC<{ players: MpPlayer[]; answered: string[]; you: string }> = ({ players, answered, you }) => {
  const done = useMemo(() => new Set(answered), [answered]);
  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Players answered">
      {players.map((p) => {
        const has = done.has(p.id);
        return (
          <div
            key={p.id}
            title={`${p.name}${has ? ' (answered)' : ''}`}
            className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-colors ${
              has ? 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            } ${p.id === you ? 'ring-2 ring-blue-500' : ''} ${!p.connected ? 'opacity-50' : ''}`}
          >
            <span aria-hidden>{initials(p.name)}</span>
            {has && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-600 text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5" strokeWidth={3} aria-hidden />
              </span>
            )}
            <span className="sr-only">{p.name} {has ? 'answered' : 'thinking'}</span>
          </div>
        );
      })}
      <span className="ml-auto text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
        {answered.length}/{players.length} answered
      </span>
    </div>
  );
};

const StandingsList: React.FC<{ sorted: MpPlayer[]; round: QuizRound | undefined; you: string; reduceMotion: boolean }> = ({
  sorted, round, you, reduceMotion,
}) => (
  <Card className="p-4">
    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Standings</h2>
    <ul className="space-y-1.5">
      {sorted.map((p) => {
        const rank = rankOf(sorted, p.id);
        const pts = round?.results[p.id]?.points ?? 0;
        return (
          <motion.li
            key={p.id}
            layout={!reduceMotion}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm ${
              p.id === you ? 'bg-blue-50 dark:bg-blue-950/40 ring-1 ring-blue-500/30' : 'bg-slate-50 dark:bg-slate-800/60'
            }`}
          >
            <span className="w-6 text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0 flex items-center justify-center">
              {rank === 1 && p.score > 0 ? <Crown className="w-4 h-4 text-amber-500" aria-label="Leader" /> : `#${rank}`}
            </span>
            <span className="flex-1 min-w-0 truncate font-semibold text-slate-800 dark:text-slate-100">
              {p.name}{p.id === you && <span className="ml-1 text-xs font-normal text-slate-500">(you)</span>}
            </span>
            {!p.connected && <WifiOff className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-label="Reconnecting" />}
            <Streak n={p.streak} />
            <span className={`text-xs font-semibold tabular-nums shrink-0 ${pts > 0 ? 'text-green-600 dark:text-green-400' : 'text-slate-400'}`}>+{pts}</span>
            <span className="font-display font-bold text-slate-900 dark:text-slate-50 tabular-nums shrink-0 min-w-[3rem] text-right">{p.score}</span>
          </motion.li>
        );
      })}
    </ul>
  </Card>
);

const EndedView: React.FC<{
  view: QuizView; sorted: MpPlayer[]; you: string; reviewItems: ReviewItem[]; onRematch(): void; onExit(): void;
}> = ({ view, sorted, you, reviewItems, onRematch, onExit }) => {
  const isHost = view.hostId === you;
  const me = sorted.find((p) => p.id === you);
  const opp = sorted.find((p) => p.id !== you);
  const headline = view.kind === 'duel'
    ? (me?.score ?? 0) > (opp?.score ?? 0) ? 'You win!' : (me?.score ?? 0) < (opp?.score ?? 0) ? 'You lost' : 'Draw'
    : 'Final standings';
  const podium = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <Card className="p-5 text-center space-y-4">
        <div role="status" aria-live="polite">
          <Trophy className="w-8 h-8 mx-auto text-amber-500 mb-1.5" aria-hidden />
          <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-slate-50">{headline}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{view.settings.label} · {view.rounds.length} questions</p>
        </div>

        <div className={`grid gap-2.5 ${podium.length === 2 ? 'grid-cols-2' : podium.length >= 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'}`}>
          {podium.map((p, idx) => {
            const rank = rankOf(sorted, p.id);
            return (
              <div key={p.id} className={`rounded-xl border p-3 text-center ${MEDALS[idx] ?? MEDALS[1]} ${p.id === you ? 'ring-2 ring-blue-500/60' : ''}`}>
                <div className="flex items-center justify-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                  {rank === 1 && p.score > 0 && <Crown className="w-3.5 h-3.5 text-amber-500" aria-hidden />}
                  <span>#{rank}</span>
                </div>
                <p className="mt-1 font-semibold text-sm text-slate-900 dark:text-slate-50 truncate">
                  {p.name}{p.id === you && <span className="ml-1 text-xs font-normal text-slate-500">(you)</span>}
                </p>
                <p className="mt-1 font-display font-bold text-xl text-slate-900 dark:text-slate-50 tabular-nums">{p.score}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{p.correct}/{view.total} correct</p>
              </div>
            );
          })}
        </div>

        {rest.length > 0 && (
          <ul className="space-y-1.5 text-left pt-1">
            {rest.map((p) => (
              <li key={p.id} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${p.id === you ? 'bg-blue-50 dark:bg-blue-950/40 font-semibold' : 'bg-slate-50 dark:bg-slate-800/60'}`}>
                <span className="w-6 text-xs font-bold text-slate-500 tabular-nums">#{rankOf(sorted, p.id)}</span>
                <span className="flex-1 min-w-0 truncate text-slate-800 dark:text-slate-100">
                  {p.name}{p.id === you && <span className="ml-1 text-xs font-normal text-slate-500">(you)</span>}
                </span>
                <span className="text-xs text-slate-500 tabular-nums">{p.correct}/{view.total}</span>
                <span className="font-display font-bold text-slate-900 dark:text-slate-50 tabular-nums">{p.score}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="pt-2 space-y-2">
          <div className="flex flex-wrap justify-center gap-2.5">
            {isHost && <Button variant="accent" onClick={onRematch}><RotateCcw className="w-4 h-4 mr-1.5" aria-hidden />Rematch</Button>}
            <Button variant="secondary" onClick={onExit}><LogOut className="w-4 h-4 mr-1.5" aria-hidden />Leave</Button>
          </div>
          {!isHost && <p className="text-xs text-slate-500 dark:text-slate-400" role="status">Waiting for the host to start a rematch…</p>}
        </div>
      </Card>
      <GameReview items={reviewItems} />
    </div>
  );
};

export const QuizRoom: React.FC<QuizRoomProps> = ({ conn, view, you, onExit }) => {
  const { record } = useGameProgress();
  const reduceMotion = Boolean(useReducedMotion());
  const inRound = view.phase === 'question' || view.phase === 'reveal';
  const remainingMs = useCountdown(inRound ? view.deadline : null, conn.msLeft);

  const [localAnsweredKey, setLocalAnsweredKey] = useState<string | null>(null);
  const recordedRef = useRef<Set<string>>(new Set());
  const startedAtRef = useRef<number>(inRound ? Date.now() : 0);
  const gameRunRef = useRef<number>(1);
  const prevPhaseRef = useRef(view.phase);
  const loggedGameRef = useRef<string | null>(null);

  useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = view.phase;
    if (view.phase === 'lobby') {
      startedAtRef.current = 0;
      recordedRef.current.clear();
      setLocalAnsweredKey(null);
    } else if (prev === 'lobby' && view.phase === 'question') {
      gameRunRef.current += 1;
      startedAtRef.current = Date.now();
    } else if (view.phase === 'question' && startedAtRef.current === 0) {
      startedAtRef.current = Date.now();
    }
  }, [view.phase]);

  useEffect(() => {
    if (view.phase !== 'ended') return;
    const endKey = `${view.code}:${gameRunRef.current}:${view.rounds[0]?.questionId ?? ''}`;
    if (loggedGameRef.current === endKey) return;
    loggedGameRef.current = endKey;
    const answeredCount = view.rounds.filter((r) => r.results[you]?.choice != null).length;
    if (answeredCount <= 0) return;
    const correctCount = view.rounds.filter((r) => r.results[you]?.correct).length;
    const seconds = startedAtRef.current > 0 ? Math.max(1, (Date.now() - startedAtRef.current) / 1000) : view.rounds.length * view.settings.seconds;
    recordStudyActivity({ questionsAnswered: answeredCount, correct: correctCount, seconds });
  }, [view.phase, view.code, view.rounds, view.settings.seconds, you]);

  const handleExit = useCallback(() => {
    conn.send({ t: 'leave' });
    onExit();
  }, [conn, onExit]);

  const question = useMemo(() => (view.questionId ? findQuestion(view.questionId) : undefined), [view.questionId]);
  const sortedPlayers = useMemo(() => sortPlayers(view.players), [view.players]);
  const answeredLocally = localAnsweredKey === `${view.index}:${view.questionId ?? ''}`;
  const answeredOnServer = view.answered.includes(you);
  const hasAnswered = answeredLocally || answeredOnServer;
  const timeUp = view.phase === 'question' && view.deadline !== null && remainingMs <= 0;
  const lockQuestion = !answeredLocally && ((view.phase === 'question' && (timeUp || answeredOnServer)) || view.phase === 'reveal');

  useEffect(() => {
    if (!lockQuestion) return;
    const blockKeys = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ('1234abcd'.includes(e.key.toLowerCase())) e.stopImmediatePropagation();
    };
    window.addEventListener('keydown', blockKeys, true);
    return () => window.removeEventListener('keydown', blockKeys, true);
  }, [lockQuestion]);

  const handleAnswered = useCallback((correct: boolean, chosenIdx: number) => {
    if (!question || view.phase !== 'question' || timeUp) return;
    const key = `${gameRunRef.current}:${view.index}:${question.id}`;
    if (recordedRef.current.has(key)) return;
    recordedRef.current.add(key);
    setLocalAnsweredKey(`${view.index}:${question.id}`);
    conn.send({ t: 'answer', index: view.index, choice: chosenIdx });
    const me = view.players.find((p) => p.id === you);
    const subject = subjectOf(question.id);
    if (!correct) logMistake({ questionId: question.id, subjectCode: subject, userAnswer: chosenIdx });
    record({ type: 'answer', subject, category: question.category ?? 'theory', correct, combo: correct ? (me?.streak ?? 0) + 1 : 0, source: 'run' });
  }, [question, view.phase, view.index, view.players, you, timeUp, conn, record]);

  const reviewItems = useMemo<ReviewItem[]>(() => {
    if (view.phase !== 'ended') return [];
    return view.rounds.map((round, idx) => {
      const q = findQuestion(round.questionId);
      const res = round.results[you];
      const choice = res?.choice ?? null;
      return {
        id: `${round.questionId}-${idx}`,
        prompt: q?.question ?? `Question ${idx + 1}`,
        correct: Boolean(res?.correct),
        yourAnswer: choice !== null && q?.options[choice] !== undefined ? q.options[choice] : 'No answer',
        correctAnswer: q?.options[round.answer] ?? q?.options[q.answer],
        explanation: q?.explanation,
        tag: q ? `${subjectOf(q.id)} · ${q.topic}` : undefined,
      };
    });
  }, [view.phase, view.rounds, you]);

  const secondsLeft = Math.ceil(remainingMs / 1000);
  const lowTime = view.phase === 'question' && remainingMs < 5000;
  const pct = Math.min(100, Math.max(0, (remainingMs / Math.max(1000, view.settings.seconds * 1000)) * 100));
  const lastRound = view.phase === 'reveal' ? view.rounds[view.rounds.length - 1] : undefined;
  const myResult = lastRound?.results[you];
  const revealCorrectIdx = lastRound?.answer ?? question?.answer ?? 0;

  return (
    <PageWrapper>
      <div className="max-w-3xl w-full mx-auto space-y-4">
        <GameHeader
          title={ROOM_KIND_LABELS[view.kind]}
          onExit={handleExit}
          right={
            <>
              {conn.status !== 'open' && (
                <span role="status" aria-live="polite" className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-2.5 py-1 text-xs font-semibold">
                  <WifiOff className="w-3.5 h-3.5" aria-hidden />Reconnecting…
                </span>
              )}
              {inRound && <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">{view.index + 1}/{view.total}</span>}
            </>
          }
        />

        {conn.error && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden /><span>{conn.error}</span>
          </div>
        )}

        {view.phase === 'lobby' && <RoomLobby conn={conn} view={view} you={you} />}

        {view.phase === 'ended' && (
          <EndedView view={view} sorted={sortedPlayers} you={you} reviewItems={reviewItems} onRematch={() => conn.send({ t: 'rematch' })} onExit={handleExit} />
        )}

        {inRound && (
          <>
            <ScoreBar view={view} sorted={sortedPlayers} you={you} />

            {view.phase === 'question' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className={`inline-flex items-center gap-1 tabular-nums ${lowTime ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-300'}`}>
                    <Clock className="w-3.5 h-3.5" aria-hidden />{timeUp ? "Time's up" : `${secondsLeft}s`}
                  </span>
                  {hasAnswered && !timeUp && <span className="text-green-700 dark:text-green-400" role="status">Answered · waiting for others…</span>}
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden" aria-hidden>
                  <div className={`h-full rounded-full transition-[width] duration-200 ease-linear ${lowTime ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="sr-only" role="status" aria-live="polite">
                  {timeUp ? "Time's up." : secondsLeft === 5 ? '5 seconds remaining.' : ''}
                </span>
                <AnsweredStrip players={view.players} answered={view.answered} you={you} />
              </div>
            ) : (
              <Card className="px-4 py-3 flex flex-wrap items-center justify-between gap-2" borderType={myResult?.correct ? 'success' : 'slate'}>
                <div className="flex items-center gap-2" role="status" aria-live="polite">
                  {myResult?.correct ? <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" aria-hidden /> : <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" aria-hidden />}
                  <span className={`font-display font-bold text-base tabular-nums ${myResult?.points ? 'text-green-700 dark:text-green-400' : 'text-slate-700 dark:text-slate-200'}`}>
                    +{myResult?.points ?? 0} pts
                  </span>
                  {myResult?.choice == null && <span className="text-xs text-slate-500 dark:text-slate-400">· Time&apos;s up</span>}
                </div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {view.index + 1 < view.total ? `Next question in ${secondsLeft}s` : `Final results in ${secondsLeft}s`}
                </span>
              </Card>
            )}

            {question ? (
              <div className="relative">
                <div className={lockQuestion ? 'pointer-events-none select-none opacity-75' : undefined} aria-disabled={lockQuestion || undefined}>
                  <GameQuestion key={view.questionId} question={question} onAnswered={handleAnswered} compact />
                </div>
                {view.phase === 'question' && timeUp && !hasAnswered && (
                  <div role="status" aria-live="polite" className="absolute inset-0 z-10 rounded-2xl bg-slate-900/45 dark:bg-slate-950/60 backdrop-blur-[1px] flex items-center justify-center p-4">
                    <span className="inline-flex items-center gap-2 rounded-xl bg-red-600 text-white px-4 py-2 text-sm font-bold shadow-lg">
                      <Clock className="w-4 h-4" aria-hidden />Time&apos;s up
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <Card className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">Loading question…</Card>
            )}

            {view.phase === 'reveal' && question && !answeredLocally && (
              <Card className="p-5" borderType={myResult?.correct ? 'success' : 'danger'}>
                <p role="status" className={`flex items-center gap-2 font-semibold ${myResult?.correct ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                  {myResult?.correct ? <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden /> : <XCircle className="w-5 h-5 shrink-0" aria-hidden />}
                  <span>
                    {myResult?.correct ? 'Correct!' : `${myResult?.choice == null ? "Time's up." : 'Not quite.'} Correct answer: ${question.options[revealCorrectIdx]}`}
                  </span>
                </p>
                <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300">{question.explanation}</p>
              </Card>
            )}

            {view.phase === 'reveal' && <StandingsList sorted={sortedPlayers} round={lastRound} you={you} reduceMotion={reduceMotion} />}
          </>
        )}
      </div>
    </PageWrapper>
  );
};

export default QuizRoom;
