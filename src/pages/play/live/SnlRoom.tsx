import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight, ArrowUpRight, CheckCircle2, Clock, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6,
  Dices, Trophy, WifiOff, X, XCircle,
} from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { GameHeader } from '../../../components/play/GameHeader';
import { GameQuestion } from '../../../components/play/GameQuestion';
import { GameReview } from '../../../components/play/GameReview';
import { SnlBoard } from '../../../components/play/SnlBoard';
import { RoomLobby } from '../../../components/play/live/RoomLobby';
import { findQuestion, subjectOf } from '../../../data/questionBank';
import { boardById, type SnlPlayer } from '../../../game/snakesLadders';
import type { ReviewItem } from '../../../game/review';
import { useGameProgress } from '../../../hooks/useGameProgress';
import type { RoomConnection } from '../../../hooks/useRoom';
import { logMistake, recordStudyActivity } from '../../../lib/activity';
import type { SnlEvent, SnlSeat, SnlView } from '../../../shared/multiplayer';
import type { Question } from '../../../types';

export interface SnlRoomProps {
  conn: RoomConnection;
  view: SnlView;
  you: string;
  onExit(): void;
}

const DICE_ICONS = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6] as const;
const noop = () => {};

function describeEvent(e: SnlEvent, nameOf: (id: string) => string): string {
  const who = nameOf(e.by);
  if (e.roll !== null) return `${who} rolled ${e.roll} → square ${e.to}`;
  if (e.kind === 'ladder') {
    if (e.correct) return `${who} climbed a ladder to ${e.to}`;
    return `${who} ${e.choice === null ? 'timed out on a ladder' : 'missed the ladder'} (stayed on ${e.to})`;
  }
  if (e.kind === 'snake') return e.correct ? `${who} dodged a snake` : `${who} slid down a snake to ${e.to}`;
  return `${who} moved to square ${e.to}`;
}

function outcomeSummary(e: SnlEvent, who: string): string {
  if (e.kind === 'ladder') {
    if (e.correct) return `${who} got it right — climbed to square ${e.to}!`;
    return `${who} ${e.choice === null ? 'ran out of time' : 'missed'} — stayed on square ${e.to}.`;
  }
  if (e.correct) return `${who} got it right — dodged the snake!`;
  return `${who} ${e.choice === null ? 'ran out of time' : 'missed'} — slid down to square ${e.to}.`;
}

const SeatRow: React.FC<{ seat: SnlSeat; isYou: boolean; active: boolean; offline?: boolean }> = ({
  seat, isYou, active, offline,
}) => (
  <div className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${
    active ? 'bg-blue-50 dark:bg-slate-800 font-semibold text-slate-900 dark:text-slate-50' : 'text-slate-700 dark:text-slate-300'
  }`}>
    <span className="flex items-center gap-2.5 min-w-0">
      <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" style={{ backgroundColor: seat.color }} aria-hidden />
      <span className="truncate">
        {seat.name}
        {isYou && <span className="ml-1 text-xs font-normal text-slate-500">(you)</span>}
      </span>
      {offline && <WifiOff className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-label="Offline" />}
    </span>
    <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400 shrink-0">Sq {seat.position} / 64</span>
  </div>
);

const AnswerResultCard: React.FC<{
  event: SnlEvent;
  question: Question;
  who: string;
  onDismiss?: () => void;
}> = ({ event, question, who, onDismiss }) => {
  const right = Boolean(event.correct);
  const picked = event.choice !== null && event.choice !== undefined ? question.options[event.choice] : null;
  return (
    <Card className="p-4 space-y-2" borderType={right ? 'success' : 'danger'}>
      <div className="flex items-start justify-between gap-2">
        <p role="status" aria-live="polite" className={`flex items-start gap-2 text-sm font-semibold ${right ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
          {right ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> : <XCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden />}
          <span>{outcomeSummary(event, who)}</span>
        </p>
        {onDismiss && (
          <button type="button" onClick={onDismiss} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0" aria-label="Dismiss answer details">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{question.question}</p>
      <dl className="grid gap-1 text-xs">
        {!right && picked && (
          <div className="flex gap-1.5">
            <dt className="text-slate-500 dark:text-slate-400 shrink-0">Answered:</dt>
            <dd className="min-w-0 break-words text-red-700 dark:text-red-300">{picked}</dd>
          </div>
        )}
        <div className="flex gap-1.5">
          <dt className="text-slate-500 dark:text-slate-400 shrink-0">Correct:</dt>
          <dd className="min-w-0 break-words font-medium text-green-800 dark:text-green-300">{question.options[question.answer]}</dd>
        </div>
      </dl>
      {question.explanation && (
        <p className="text-xs leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300 pt-1 border-t border-slate-100 dark:border-slate-800">
          {question.explanation}
        </p>
      )}
    </Card>
  );
};

export const SnlRoom: React.FC<SnlRoomProps> = ({ conn, view, you, onExit }) => {
  const { record } = useGameProgress();
  const { msLeft: getMsLeft } = conn;

  const [msLeft, setMsLeft] = useState<number>(() => getMsLeft(view.deadline));
  const [rolledOnView, setRolledOnView] = useState<SnlView | null>(null);
  const [dismissedAnswerIdx, setDismissedAnswerIdx] = useState(-1);
  const [xpEarned, setXpEarned] = useState(0);

  const startedAtRef = useRef(Date.now());
  const yourStatsRef = useRef({ answered: 0, correct: 0 });
  const answeredKeysRef = useRef<Set<string>>(new Set());
  const endRecordedRef = useRef(false);
  const prevPhaseRef = useRef(view.phase);

  useEffect(() => {
    if (view.phase !== 'playing' || view.deadline === null) return;
    const update = () => setMsLeft(getMsLeft(view.deadline));
    update();
    const id = window.setInterval(update, 250);
    return () => window.clearInterval(id);
  }, [getMsLeft, view.phase, view.deadline, view.now]);

  useEffect(() => {
    if (conn.error) setRolledOnView(null);
  }, [conn.error]);

  useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = view.phase;
    if (view.phase === 'lobby') {
      endRecordedRef.current = false;
      yourStatsRef.current = { answered: 0, correct: 0 };
      answeredKeysRef.current.clear();
      startedAtRef.current = Date.now();
      setXpEarned(0);
      setDismissedAnswerIdx(-1);
      return;
    }
    if (view.phase === 'playing' && prev === 'lobby') {
      startedAtRef.current = Date.now();
      return;
    }
    if (view.phase === 'ended' && !endRecordedRef.current) {
      endRecordedRef.current = true;
      if (view.winner === you) {
        const r = record({ type: 'snl_win' });
        setXpEarned((x) => x + r.xpGained);
      }
      const { answered, correct } = yourStatsRef.current;
      if (answered > 0) {
        recordStudyActivity({ questionsAnswered: answered, correct, seconds: (Date.now() - startedAtRef.current) / 1000 });
      }
    }
  }, [view.phase, view.winner, you, record]);

  const currentSeat = view.seats[view.turn];
  const isMyTurn = view.phase === 'playing' && currentSeat?.id === you;

  useEffect(() => {
    if (view.phase !== 'playing' || !view.pending || isMyTurn) return;
    const block = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ('1234abcd'.includes(e.key.toLowerCase())) {
        e.stopPropagation();
        e.stopImmediatePropagation();
      }
    };
    window.addEventListener('keydown', block, true);
    return () => window.removeEventListener('keydown', block, true);
  }, [view.phase, view.pending, isMyTurn]);

  const nameById = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of view.players) m.set(p.id, p.name);
    for (const s of view.seats) m.set(s.id, s.name);
    return m;
  }, [view.players, view.seats]);

  const connectedById = useMemo(() => new Map(view.players.map((p) => [p.id, p.connected])), [view.players]);
  const nameOf = (id: string) => nameById.get(id) ?? 'Player';
  const board = useMemo(() => boardById(view.boardId ?? ''), [view.boardId]);
  const boardPlayers: SnlPlayer[] = useMemo(
    () => view.seats.map((s) => ({ name: s.name, color: s.color, position: s.position, isOdy: false })),
    [view.seats],
  );

  const reviewItems: ReviewItem[] = useMemo(() => {
    if (view.phase !== 'ended') return [];
    return view.log.flatMap((e, idx) => {
      if (!e.questionId || e.correct === undefined) return [];
      const q = findQuestion(e.questionId);
      if (!q) return [];
      const who = nameById.get(e.by) ?? 'Player';
      return [{
        id: `${e.questionId}-${idx}`,
        prompt: q.question,
        correct: e.correct,
        yourAnswer: e.choice !== null && e.choice !== undefined ? q.options[e.choice] : 'No answer (timed out)',
        correctAnswer: q.options[q.answer],
        explanation: q.explanation,
        tag: e.kind ? `${who} · ${e.kind}` : who,
      }];
    });
  }, [view.phase, view.log, nameById]);

  const lastAnswer = useMemo(() => {
    for (let i = view.log.length - 1; i >= 0; i -= 1) {
      const e = view.log[i];
      if (e.questionId && e.correct !== undefined) return { event: e, index: i };
    }
    return null;
  }, [view.log]);

  const handleExit = () => {
    conn.send({ t: 'leave' });
    onExit();
  };

  const handleRoll = () => {
    if (!isMyTurn || view.pending || rolledOnView === view) return;
    setRolledOnView(view);
    conn.send({ t: 'roll' });
  };

  const handleAnswer = (correct: boolean, chosenIdx: number) => {
    if (!isMyTurn || !view.pending) return;
    const key = `${view.log.length}:${view.pending.questionId}`;
    if (answeredKeysRef.current.has(key)) return;
    answeredKeysRef.current.add(key);
    conn.send({ t: 'snlAnswer', choice: chosenIdx });

    const q = findQuestion(view.pending.questionId);
    if (!q) return;
    yourStatsRef.current.answered += 1;
    if (correct) yourStatsRef.current.correct += 1;
    else logMistake({ questionId: q.id, subjectCode: subjectOf(q.id), userAnswer: chosenIdx });
    const r = record({ type: 'answer', subject: subjectOf(q.id), category: q.category ?? 'theory', correct, combo: correct ? 1 : 0, source: 'snl' });
    setXpEarned((x) => x + r.xpGained);
  };

  const statusPill = conn.status !== 'open' ? (
    <span role="status" className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 px-2.5 py-1 text-xs font-semibold">
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden />Reconnecting…
    </span>
  ) : undefined;

  const errorToast = conn.error ? (
    <div role="alert" className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] rounded-xl bg-red-600 text-white px-4 py-2 text-sm font-medium shadow-lg">
      {conn.error}
    </div>
  ) : null;

  if (view.phase === 'lobby') {
    return (
      <PageWrapper>
        <div className="max-w-5xl w-full mx-auto">
          <GameHeader title="Snakes & Ladders" onExit={handleExit} right={statusPill} />
          <RoomLobby conn={conn} view={view} you={you} />
        </div>
        {errorToast}
      </PageWrapper>
    );
  }

  const isHost = view.hostId === you;
  const pendingQuestion = view.pending ? findQuestion(view.pending.questionId) : undefined;
  const latestLog = view.log[view.log.length - 1];
  const resolvedPending =
    view.pending && latestLog?.questionId === view.pending.questionId && latestLog.correct !== undefined ? latestLog : null;
  const lastAnswerQuestion = lastAnswer?.event.questionId ? findQuestion(lastAnswer.event.questionId) : undefined;
  const recentFeed = view.log.slice(-6).reverse();
  const secsLeft = Math.ceil(msLeft / 1000);
  const DiceIcon = view.lastRoll !== null ? DICE_ICONS[Math.max(0, Math.min(5, view.lastRoll - 1))] : null;
  const standings = [...view.seats].sort((a, b) => (a.id === view.winner ? -1 : b.id === view.winner ? 1 : b.position - a.position));

  return (
    <PageWrapper>
      <div className="max-w-5xl w-full mx-auto">
        <GameHeader title="Snakes & Ladders" onExit={handleExit} right={statusPill} />

        {view.phase === 'ended' && (
          <Card className="p-5 sm:p-6 mb-6 text-center space-y-4" borderType="success">
            <div role="status" aria-live="polite">
              <p className="inline-flex items-center gap-2 font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                <Trophy className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden />
                {view.winner === you ? 'You win!' : `${view.winner ? nameOf(view.winner) : 'Winner'} wins!`}
              </p>
              {xpEarned > 0 && <p className="font-display font-bold text-blue-600 dark:text-blue-400 mt-1">+{xpEarned} XP</p>}
            </div>
            <div className="max-w-sm mx-auto space-y-1.5 text-left">
              {standings.map((s) => <SeatRow key={s.id} seat={s} isYou={s.id === you} active={s.id === view.winner} />)}
            </div>
            <GameReview items={reviewItems} title="Review everyone's answers" />
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {isHost ? (
                <Button variant="accent" onClick={() => conn.send({ t: 'rematch' })} disabled={conn.status !== 'open'}>Play again</Button>
              ) : (
                <p role="status" className="w-full text-xs text-slate-500 dark:text-slate-400">Waiting for the host…</p>
              )}
              <Button variant="secondary" onClick={handleExit}>Leave</Button>
            </div>
          </Card>
        )}

        <div className="grid lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
          <div className="min-w-0">
            <SnlBoard board={board} players={boardPlayers} activeTurn={view.phase === 'playing' ? view.turn : -1} />
          </div>

          <div className="space-y-4 min-w-0">
            <Card className="p-4 space-y-2">
              {view.seats.map((s, idx) => (
                <SeatRow key={s.id} seat={s} isYou={s.id === you} active={view.phase === 'playing' && idx === view.turn} offline={!(connectedById.get(s.id) ?? true)} />
              ))}
              {(DiceIcon || (view.phase === 'playing' && view.deadline !== null)) && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {DiceIcon ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <DiceIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden />
                      <span>Last roll: {view.lastRoll}</span>
                    </span>
                  ) : <span />}
                  {view.phase === 'playing' && view.deadline !== null && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden />
                      {view.pending ? `Auto-answer in ${secsLeft}s` : `Auto-roll in ${secsLeft}s`}
                    </span>
                  )}
                </div>
              )}
            </Card>

            {view.phase === 'playing' && !view.pending && (
              <Card className="p-5 text-center space-y-3">
                <p role="status" aria-live="polite" className="font-display font-bold text-slate-900 dark:text-slate-50">
                  {isMyTurn ? 'Your turn' : `${currentSeat?.name ?? 'Player'}'s turn`}
                </p>
                {isMyTurn ? (
                  <Button variant="accent" size="lg" fullWidth disabled={rolledOnView === view || conn.status !== 'open'} onClick={handleRoll}>
                    <Dices className="w-5 h-5 mr-2" aria-hidden />Roll
                  </Button>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Waiting for {currentSeat?.name ?? 'player'} to roll…</p>
                )}
              </Card>
            )}

            {view.phase === 'playing' && !view.pending && lastAnswer && lastAnswerQuestion && dismissedAnswerIdx !== lastAnswer.index && (
              <AnswerResultCard
                event={lastAnswer.event}
                question={lastAnswerQuestion}
                who={lastAnswer.event.by === you ? 'You' : nameOf(lastAnswer.event.by)}
                onDismiss={() => setDismissedAnswerIdx(lastAnswer.index)}
              />
            )}

            {view.phase === 'playing' && view.pending && (
              <div className="space-y-3">
                <Card className="p-3 flex items-center gap-2 text-sm font-semibold" borderType="accent">
                  {view.pending.kind === 'ladder'
                    ? <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden />
                    : <ArrowDownRight className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden />}
                  <span role="status" aria-live="polite">
                    {view.pending.kind === 'ladder'
                      ? `Answer right to climb to ${view.pending.to}`
                      : `Answer right to dodge the snake (else slide to ${view.pending.to})`}
                  </span>
                </Card>

                {pendingQuestion ? (
                  isMyTurn ? (
                    <GameQuestion key={view.pending.questionId} question={pendingQuestion} onAnswered={handleAnswer} compact />
                  ) : (
                    <div className="space-y-2">
                      <p role="status" aria-live="polite" className="text-xs font-semibold text-slate-600 dark:text-slate-300 px-1">
                        {currentSeat?.name ?? 'Player'} is answering…
                      </p>
                      <div className="pointer-events-none opacity-90 select-none" aria-disabled="true">
                        <GameQuestion key={view.pending.questionId} question={pendingQuestion} onAnswered={noop} compact />
                      </div>
                    </div>
                  )
                ) : (
                  <Card className="p-4 text-xs text-slate-500 dark:text-slate-400">Question unavailable on this device.</Card>
                )}

                {resolvedPending && pendingQuestion && (
                  <AnswerResultCard event={resolvedPending} question={pendingQuestion} who={resolvedPending.by === you ? 'You' : nameOf(resolvedPending.by)} />
                )}
              </div>
            )}

            {recentFeed.length > 0 && (
              <Card className="p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Activity</h2>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300" aria-live="polite">
                  {recentFeed.map((e, i) => (
                    <li key={view.log.length - 1 - i} className={i === 0 ? 'font-medium text-slate-900 dark:text-slate-100' : undefined}>
                      {describeEvent(e, nameOf)}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        </div>
      </div>
      {errorToast}
    </PageWrapper>
  );
};

export default SnlRoom;
