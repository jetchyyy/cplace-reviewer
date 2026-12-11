import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Dices, RotateCcw, Trophy, Users } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Ody } from '../../components/common/Ody';
import { GameHeader } from '../../components/play/GameHeader';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { GameQuestion } from '../../components/play/GameQuestion';
import { GameReview } from '../../components/play/GameReview';
import { HintBar } from '../../components/play/HintBar';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { FreeQuestionsHint } from '../../components/plan/FreeQuestionsHint';
import type { ReviewItem } from '../../game/review';
import { SnlBoard } from '../../components/play/SnlBoard';
import { useChoiceHints } from '../../hooks/useChoiceHints';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { getPool, subjectOf } from '../../data/questionBank';
import { logMistake, recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import {
  BOARDS,
  boardById,
  clearSnl,
  createGame,
  loadSnl,
  odyAnswers,
  resolvePending,
  rollDie,
  saveSnl,
  type OdyLevel,
  type SnlState,
} from '../../game/snakesLadders';

export const SnakesLadders: React.FC = () => {
  const navigate = useNavigate();
  const { subject, type, topic, query, scope } = usePlayFilters();
  const { record } = useGameProgress();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const pool = useMemo(() => getPool(subject, type, topic, scope), [subject, type, topic, scope]);
  const questionById = useMemo(() => new Map(pool.map((q) => [q.id, q])), [pool]);

  const [saved, setSaved] = useState<SnlState | null>(() => {
    const s = loadSnl(localStorage);
    return s && s.winner === null ? s : null;
  });
  const [state, setState] = useState<SnlState | null>(null);
  const [hitLimit, setHitLimit] = useState(false);

  // Setup state
  const [mode, setMode] = useState<'ody' | 'room'>('ody');
  const [odyLevel, setOdyLevel] = useState<OdyLevel>('normal');
  const [boardId, setBoardId] = useState<string>(BOARDS[0].id);
  const [names, setNames] = useState<string[]>(['You', 'Player 2']);
  const [playerCount, setPlayerCount] = useState(2);

  // Turn UI state
  const [pendingAnswered, setPendingAnswered] = useState<boolean | null>(null);
  const [odyStatus, setOdyStatus] = useState<string | null>(null);
  const [xpEarned, setXpEarned] = useState(0);
  const [review, setReview] = useState<ReviewItem[]>([]);
  const startedAt = useRef(Date.now());
  const p1Stats = useRef({ answered: 0, correct: 0 });
  const loggedP1Ref = useRef({ answered: 0, correct: 0 });
  const initialRemainingRef = useRef(remainingQuestions);
  const winRecorded = useRef(false);

  const flushP1Activity = () => {
    const deltaAnswered = p1Stats.current.answered - loggedP1Ref.current.answered;
    const deltaCorrect = p1Stats.current.correct - loggedP1Ref.current.correct;
    if (deltaAnswered <= 0) return;
    loggedP1Ref.current = { ...p1Stats.current };
    recordStudyActivity({
      questionsAnswered: deltaAnswered,
      correct: deltaCorrect,
      seconds: (Date.now() - startedAt.current) / 1000,
    });
    startedAt.current = Date.now();
  };

  const exit = () => {
    flushP1Activity();
    navigate(`/play${query}`);
  };

  const commitState = (next: SnlState) => {
    setState(next);
    if (next.winner !== null) {
      clearSnl(localStorage);
      setSaved(null);
    } else {
      saveSnl(localStorage, next);
      setSaved(next);
    }
  };

  const startNew = () => {
    const freshRemaining = remainingFreeQuestions(readDailyActivity());
    if (!isPro && freshRemaining <= 0) {
      setHitLimit(true);
      return;
    }
    initialRemainingRef.current = freshRemaining;
    setHitLimit(false);
    const activeNames = mode === 'ody' ? [names[0]?.trim() || 'You'] : names.slice(0, playerCount).map((n, i) => n.trim() || `Player ${i + 1}`);
    const s = createGame({
      mode,
      names: activeNames,
      odyLevel,
      boardId,
      questionIds: pool.map((q) => q.id),
      seed: String(Date.now()),
    });
    setPendingAnswered(null);
    setOdyStatus(null);
    setXpEarned(0);
    startedAt.current = Date.now();
    p1Stats.current = { answered: 0, correct: 0 };
    loggedP1Ref.current = { answered: 0, correct: 0 };
    setReview([]);
    winRecorded.current = false;
    commitState(s);
  };

  const resumeSaved = () => {
    if (!saved) return;
    const freshRemaining = remainingFreeQuestions(readDailyActivity());
    if (!isPro && freshRemaining <= 0) {
      setHitLimit(true);
      return;
    }
    initialRemainingRef.current = freshRemaining;
    setHitLimit(false);
    setPendingAnswered(null);
    setOdyStatus(null);
    setXpEarned(0);
    startedAt.current = Date.now();
    p1Stats.current = { answered: 0, correct: 0 };
    loggedP1Ref.current = { answered: 0, correct: 0 };
    setReview([]);
    winRecorded.current = false;
    setState(saved);
  };

  // Record win + study activity once when winner is reached
  useEffect(() => {
    if (!state || state.winner === null || winRecorded.current) return;
    winRecorded.current = true;
    if (state.winner === 0) {
      const r = record({ type: 'snl_win' });
      setXpEarned((x) => x + r.xpGained);
    }
    flushP1Activity();
  }, [state, record]);

  const handleRoll = () => {
    if (!state || state.pending || state.winner !== null || hitLimit) return;
    if (state.players[state.turn]?.isOdy) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    const next = rollDie(state, roll, Math.random);
    setPendingAnswered(null);
    commitState(next);
  };

  // Automated Ody turn
  useEffect(() => {
    if (!state || state.winner !== null || hitLimit) return;
    const current = state.players[state.turn];
    if (!current?.isOdy) return;

    if (!state.pending) {
      setOdyStatus('Ody is rolling the die...');
      const t = window.setTimeout(() => {
        const roll = Math.floor(Math.random() * 6) + 1;
        const next = rollDie(state, roll, Math.random);
        setOdyStatus(
          next.pending
            ? `Ody rolled ${roll} and landed on a ${next.pending.kind}!`
            : `Ody rolled ${roll}.`,
        );
        commitState(next);
      }, 650);
      return () => window.clearTimeout(t);
    }

    const t = window.setTimeout(() => {
      const ok = odyAnswers(state.odyLevel, Math.random);
      const kind = state.pending?.kind;
      const next = resolvePending(state, ok);
      setOdyStatus(
        kind === 'ladder'
          ? ok ? 'Ody answered right and climbed the ladder!' : 'Ody missed and stayed put.'
          : ok ? 'Ody answered right and dodged the snake!' : 'Ody missed and slid down the snake!',
      );
      commitState(next);
    }, 850);
    return () => window.clearTimeout(t);
  }, [state, hitLimit]);

  const handleAnswered = (correct: boolean, chosenIdx: number) => {
    if (!state?.pending) return;
    setPendingAnswered(correct);
    // Every human player's question goes into the optional end-of-game review
    const asked = questionById.get(state.pending.questionId);
    if (asked) {
      const who = state.players[state.turn]?.name ?? 'Player';
      const where = state.pending.kind === 'ladder' ? 'ladder' : 'snake';
      setReview((r) => [...r, {
        id: `${asked.id}-${r.length}`,
        prompt: asked.question,
        correct,
        yourAnswer: asked.options[chosenIdx],
        correctAnswer: asked.options[asked.answer],
        explanation: asked.explanation,
        tag: state.mode === 'room' ? `${who} · ${where}` : where,
      }]);
    }
    // Only player 1 (the device owner) earns XP and logs mistakes
    if (state.turn === 0) {
      const q = questionById.get(state.pending.questionId);
      if (q) {
        p1Stats.current.answered += 1;
        if (correct) p1Stats.current.correct += 1;
        else logMistake({ questionId: q.id, subjectCode: subjectOf(q.id), userAnswer: chosenIdx });
        const r = record({
          type: 'answer',
          subject: subjectOf(q.id),
          category: q.category ?? 'theory',
          correct,
          combo: correct ? 1 : 0,
          source: 'snl',
        });
        setXpEarned((x) => x + r.xpGained);
      }
    }
  };

  const handleContinue = () => {
    if (!state?.pending || pendingAnswered === null) return;
    const next = resolvePending(state, pendingAnswered);
    setPendingAnswered(null);
    commitState(next);
    if (next.winner === null && !isPro && p1Stats.current.answered >= initialRemainingRef.current) {
      flushP1Activity();
      setHitLimit(true);
    }
  };

  const activePending = state && state.winner === null && !state.players[state.turn]?.isOdy ? state.pending : null;
  const activePendingQuestion = activePending ? questionById.get(activePending.questionId) : undefined;
  const clue = activePendingQuestion
    ? (activePendingQuestion.reference ? `Reference: ${activePendingQuestion.reference}` : undefined)
    : undefined;
  const hints = useChoiceHints(
    state && activePending && activePendingQuestion
      ? `${state.turn}:${activePending.from}:${activePendingQuestion.id}`
      : 'none',
    activePendingQuestion?.options.length ?? 0,
    activePendingQuestion?.answer ?? -1,
    Boolean(clue),
  );

  if (!isPro && (hitLimit || (!state && remainingQuestions <= 0))) {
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

  if (pool.length === 0) {
    return (
      <PageWrapper>
        <GameHeader title="Snakes & Ladders" onExit={exit} />
        <NotEnoughItems what="questions" onExit={exit} />
      </PageWrapper>
    );
  }

  if (!state) {
    return (
      <PageWrapper>
        <div className="max-w-lg w-full mx-auto">
          <GameHeader title="Snakes & Ladders" onExit={exit} />

          {saved && (
            <Card className="p-5 mb-5 flex items-center justify-between gap-4" borderType="accent">
              <div>
                <p className="font-display font-bold text-slate-900 dark:text-slate-50">Unfinished game</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {saved.players.map((p) => `${p.name} (Sq ${p.position})`).join(' · ')}
                </p>
              </div>
              <Button variant="accent" onClick={resumeSaved}>Resume</Button>
            </Card>
          )}

          <Card className="p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Mode</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant={mode === 'ody' ? 'primary' : 'secondary'} onClick={() => setMode('ody')}>vs Ody</Button>
                <Button variant={mode === 'room' ? 'primary' : 'secondary'} onClick={() => setMode('room')}>
                  <Users className="w-4 h-4 mr-1.5" aria-hidden />Same room
                </Button>
              </div>
            </div>

            {mode === 'ody' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="snl-p1">
                    Your name
                  </label>
                  <input
                    id="snl-p1"
                    value={names[0] ?? ''}
                    onChange={(e) => setNames([e.target.value, ...names.slice(1)])}
                    maxLength={18}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-50"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Ody difficulty</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['easy', 'normal', 'hard'] as OdyLevel[]).map((lvl) => (
                      <Button key={lvl} size="sm" variant={odyLevel === lvl ? 'primary' : 'secondary'} onClick={() => setOdyLevel(lvl)}>
                        {lvl[0].toUpperCase() + lvl.slice(1)}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Players</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[2, 3, 4].map((c) => (
                      <Button key={c} size="sm" variant={playerCount === c ? 'primary' : 'secondary'} onClick={() => setPlayerCount(c)}>
                        {c} players
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-2">
                  {Array.from({ length: playerCount }, (_, i) => (
                    <input
                      key={i}
                      aria-label={`Player ${i + 1} name`}
                      value={names[i] ?? `Player ${i + 1}`}
                      onChange={(e) => {
                        const next = [...names];
                        next[i] = e.target.value;
                        setNames(next);
                      }}
                      maxLength={18}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-50"
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Board</p>
              <div className="grid grid-cols-3 gap-2">
                {BOARDS.map((b) => (
                  <Button key={b.id} size="sm" variant={boardId === b.id ? 'primary' : 'secondary'} onClick={() => setBoardId(b.id)}>
                    {b.id[0].toUpperCase() + b.id.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            <Button variant="accent" fullWidth size="lg" onClick={startNew}>Start game</Button>
            <div className="text-center">
              <FreeQuestionsHint />
            </div>
          </Card>
        </div>
      </PageWrapper>
    );
  }

  const board = boardById(state.boardId);
  const current = state.players[state.turn];
  const pendingQuestion = state.pending ? questionById.get(state.pending.questionId) : undefined;
  const winnerPlayer = state.winner !== null ? state.players[state.winner] : null;

  return (
    <PageWrapper>
      <div className="max-w-5xl w-full mx-auto">
        <GameHeader
          title="Snakes & Ladders"
          onExit={exit}
          right={
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                clearSnl(localStorage);
                setSaved(null);
                setState(null);
              }}
              aria-label="New game"
            >
              <RotateCcw className="w-4 h-4 mr-1" aria-hidden />New
            </Button>
          }
        />

        {winnerPlayer && (
          <Card className="p-6 mb-6 text-center" borderType="success">
            <p className="inline-flex items-center gap-2 font-display font-bold text-xl text-slate-900 dark:text-slate-50">
              <Trophy className="w-6 h-6 text-blue-600 dark:text-blue-400" aria-hidden />
              {winnerPlayer.name} wins!
            </p>
            {xpEarned > 0 && <p className="font-display font-bold text-blue-600 dark:text-blue-400 mt-1">+{xpEarned} XP</p>}
            <div className="mt-4">
              <GameReview items={review} title={state.mode === 'room' ? "Review everyone's answers" : 'Review your answers'} />
            </div>
            <div className="flex justify-center gap-3 mt-4">
              <Button variant="accent" onClick={() => setState(null)}>Play again</Button>
              <Button variant="secondary" onClick={exit}>Back to Play</Button>
            </div>
          </Card>
        )}

        <div className="grid lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
          <SnlBoard board={board} players={state.players} activeTurn={state.turn} />

          <div className="space-y-4">
            <Card className="p-4 space-y-2">
              {state.players.map((p, idx) => (
                <div
                  key={`${p.name}-${idx}`}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                    idx === state.turn && state.winner === null
                      ? 'bg-blue-50 dark:bg-slate-800 font-semibold text-slate-900 dark:text-slate-50'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                      style={{ backgroundColor: p.color }}
                      aria-hidden
                    />
                    {p.name}
                  </span>
                  <span className="tabular-nums text-xs text-slate-500">Sq {p.position} / 64</span>
                </div>
              ))}
              {state.lastRoll !== null && (
                <p className="text-xs text-slate-500 pt-1">Last roll: <strong className="text-slate-800 dark:text-slate-200">{state.lastRoll}</strong></p>
              )}
            </Card>

            {state.winner === null && current?.isOdy && (
              <Card className="p-5 flex items-center gap-4">
                <Ody expression="thinking" size={72} panel />
                <div>
                  <p className="font-display font-bold text-slate-900 dark:text-slate-50">Ody&apos;s turn</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{odyStatus ?? 'Thinking...'}</p>
                </div>
              </Card>
            )}

            {state.winner === null && !current?.isOdy && !state.pending && (
              <Card className="p-5 text-center space-y-3">
                <p className="font-display font-bold text-slate-900 dark:text-slate-50">{current?.name}&apos;s turn</p>
                {odyStatus && <p className="text-xs text-slate-500">{odyStatus}</p>}
                <Button variant="accent" size="lg" fullWidth onClick={handleRoll}>
                  <Dices className="w-5 h-5 mr-2" aria-hidden />Roll die
                </Button>
              </Card>
            )}

            {state.winner === null && !current?.isOdy && state.pending && pendingQuestion && (
              <div className="space-y-3">
                <Card className="p-3 flex items-center gap-2 text-sm font-semibold" borderType="accent">
                  {state.pending.kind === 'ladder'
                    ? <ArrowUpRight className="w-4 h-4 text-blue-600 shrink-0" aria-hidden />
                    : <ArrowDownRight className="w-4 h-4 text-red-600 shrink-0" aria-hidden />}
                  <span>
                    {state.pending.kind === 'ladder'
                      ? `Ladder (${state.pending.from} → ${state.pending.to}): Answer right to climb!`
                      : `Snake (${state.pending.from} → ${state.pending.to}): Answer right to dodge!`}
                  </span>
                </Card>
                <GameQuestion
                  question={pendingQuestion}
                  onAnswered={handleAnswered}
                  compact
                  removedOptions={hints.removed}
                  hintSlot={<HintBar hints={hints} clue={clue} disabled={pendingAnswered !== null} />}
                />
                {pendingAnswered !== null && (
                  <Button variant="accent" fullWidth onClick={handleContinue}>Continue</Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default SnakesLadders;
