import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { Check, RotateCcw, Target } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { byTopic } from '../../lib/topics';
import { GameReview } from '../../components/play/GameReview';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import type { ReviewItem } from '../../game/review';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { dueCardIds, loadSrs, reviewCard, saveSrs, type SrsState } from '../../game/srs';
import { dateKey } from '../../game/random';
import { recordStudyActivity } from '../../lib/activity';
import { useFreeLimits } from '../../lib/plan';
import type { Mission } from '../../game/missions';
import glossaryRaw from '../../data/glossary';
import flashcardsRaw from '../../data/flashcards';
import type { Flashcard, GlossaryEntry } from '../../types';

interface SwipeCard {
  id: string;
  subject: string;
  prompt: string;
  answer: string;
  detail?: string;
  topic?: string;
}

const ALL_CARDS: SwipeCard[] = [
  ...(glossaryRaw as GlossaryEntry[]).map((g) => ({ id: g.id, subject: g.subjectCode, prompt: g.clue, answer: g.answer, detail: g.meaning, topic: g.topic })),
  ...(flashcardsRaw as Flashcard[]).map((f) => ({ id: f.id, subject: f.subjectCode, prompt: f.question, answer: f.answer, topic: f.topic })),
];
const SESSION_SIZE = 20;
const storage = () => (typeof localStorage === 'undefined' ? { getItem: () => null, setItem: () => undefined } : localStorage);

export const SwipeCards: React.FC = () => {
  const navigate = useNavigate();
  const { subject, topic, query } = usePlayFilters();
  const { record } = useGameProgress();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const [allowed] = useState(() => isPro || remainingQuestions > 0);
  const [hitLimit, setHitLimit] = useState(false);
  const blocked = !isPro && (!allowed || hitLimit);
  const initialRemainingRef = useRef(remainingQuestions);
  const reduceMotion = useReducedMotion();
  const today = dateKey();

  const cards = useMemo(() => byTopic(ALL_CARDS.filter((c) => subject === 'ALL' || c.subject === subject), topic), [subject, topic]);
  const [srs, setSrs] = useState<SrsState>(() => loadSrs(storage()));
  const [deck] = useState<string[]>(() => dueCardIds(cards.map((c) => c.id), loadSrs(storage()), today).slice(0, SESSION_SIZE));
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [gotCount, setGotCount] = useState(0);
  const [sessionLog, setSessionLog] = useState<ReviewItem[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const startedAt = useRef(Date.now());
  const logged = useRef(false);

  const card = cards.find((c) => c.id === deck[pos]);
  const finished = pos >= deck.length;

  const logSession = () => {
    if (logged.current || pos === 0) return;
    logged.current = true;
    recordStudyActivity({ questionsAnswered: pos, correct: gotCount, seconds: (Date.now() - startedAt.current) / 1000 });
  };
  const exit = () => {
    logSession();
    navigate(`/play${query}`);
  };

  useEffect(() => {
    if (finished) logSession();
  }, [finished]);

  const review = (gotIt: boolean) => {
    if (!card || blocked) return;
    const next = reviewCard(srs, card.id, gotIt, today);
    setSrs(next);
    saveSrs(storage(), next);
    const r = record({ type: 'swipe_review', gotIt });
    if (r.completedMissions.length) setMissions((m) => [...m, ...r.completedMissions]);
    const nextPos = pos + 1;
    const nextGot = gotCount + (gotIt ? 1 : 0);
    if (gotIt) setGotCount(nextGot);
    setSessionLog((l) => [...l, { id: card.id, prompt: card.prompt, correct: gotIt, yourAnswer: gotIt ? 'Got it' : 'Not yet', correctAnswer: card.answer, explanation: card.detail, tag: card.subject }]);
    setRevealed(false);
    setPos(nextPos);
    if (nextPos < deck.length && !isPro && nextPos >= initialRemainingRef.current) {
      if (!logged.current) {
        logged.current = true;
        recordStudyActivity({ questionsAnswered: nextPos, correct: nextGot, seconds: (Date.now() - startedAt.current) / 1000 });
      }
      setHitLimit(true);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (blocked || finished || !card) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && e.key === 'ArrowRight') review(true);
      else if (revealed && e.key === 'ArrowLeft') review(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (!revealed || blocked) return;
    if (info.offset.x > 100) review(true);
    else if (info.offset.x < -100) review(false);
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

  if (deck.length === 0 || finished) {
    const upcoming = cards.map((c) => srs[c.id]?.due).filter((d): d is string => !!d && d > today).sort()[0];
    return (
      <PageWrapper>
        <GameHeader title="Swipe Cards" onExit={exit} />
        <Card className="p-8 max-w-md mx-auto text-center space-y-3">
          <p className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
            {deck.length === 0 ? 'All caught up' : `Reviewed ${deck.length} cards`}
          </p>
          {deck.length > 0 && <p className="text-sm text-slate-600 dark:text-slate-300">{gotCount} marked "Got it". Cards you missed will come back soon.</p>}
          {upcoming && <p className="text-sm text-slate-500 dark:text-slate-400">Next review: {upcoming}</p>}
          {missions.map((m) => (
            <p key={m.id} className="text-sm flex items-center justify-center gap-2 text-slate-700 dark:text-slate-200"><Target className="w-4 h-4 text-blue-600" aria-hidden />Mission complete: {m.label}</p>
          ))}
          <GameReview items={sessionLog} title="Review this session's cards" />
          <Button className="mt-2" onClick={exit}>Back to Play</Button>
        </Card>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="max-w-xl w-full mx-auto">
        <GameHeader title="Swipe Cards" onExit={exit} right={<span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">{pos + 1}/{deck.length}</span>} />
        <motion.div
          key={card!.id}
          drag={revealed && !reduceMotion ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.6}
          onDragEnd={onDragEnd}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="touch-pan-y"
        >
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="w-full text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 min-h-[260px] flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label={revealed ? 'Answer shown' : 'Show answer'}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{card!.subject}</span>
            <p className="mt-3 text-lg font-semibold leading-relaxed text-slate-900 dark:text-slate-50">{card!.prompt}</p>
            <div className="mt-auto pt-6">
              {revealed ? (
                <div>
                  <p className="font-display font-bold text-2xl text-blue-600 dark:text-blue-400 break-words">{card!.answer}</p>
                  {card!.detail && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{card!.detail}</p>}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">Tap or press Space to reveal the answer</p>
              )}
            </div>
          </button>
        </motion.div>

        {revealed ? (
          <>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Button variant="secondary" onClick={() => review(false)} className="h-12">
                <RotateCcw className="w-4 h-4 mr-2" aria-hidden />Not yet
              </Button>
              <Button variant="accent" onClick={() => review(true)} className="h-12">
                <Check className="w-4 h-4 mr-2" aria-hidden />Got it
              </Button>
            </div>
            <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-3">Swipe right for Got it, left for Not yet, or use the arrow keys.</p>
          </>
        ) : (
          <Button variant="primary" fullWidth className="mt-4 h-12" onClick={() => setRevealed(true)}>Show answer</Button>
        )}
      </div>
    </PageWrapper>
  );
};
export default SwipeCards;
