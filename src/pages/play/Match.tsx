import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Lightbulb, Timer, X } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { CoinBalance } from '../../components/play/HintBar';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { byTopic } from '../../lib/topics';
import { GameReview } from '../../components/play/GameReview';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { HINTS } from '../../game/coins';
import type { ReviewItem } from '../../game/review';
import { useCoins } from '../../hooks/useCoins';
import { CoinIcon } from '../../components/play/CoinIcon';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { dateKey, seededRandom, shuffleWith } from '../../game/random';
import { generateCrossword } from '../../game/crossword';
import { pickMatchRound } from '../../game/match';
import { recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import glossaryRaw from '../../data/glossary';
import type { GlossaryEntry } from '../../types';

const GLOSSARY = glossaryRaw as GlossaryEntry[];
const PAIRS = 6;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export const Match: React.FC = () => {
  const navigate = useNavigate();
  const { subject, topic, query, scope, matches } = usePlayFilters();
  const { progress, record } = useGameProgress();
  const { coins, spend } = useCoins();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const [allowed] = useState(() => isPro || remainingQuestions > 0);
  const [hitLimit, setHitLimit] = useState(false);
  const blocked = !isPro && (!allowed || hitLimit);
  const reduceMotion = useReducedMotion();

  const [round, setRound] = useState(0);
  /** term id -> round it last appeared in, so new rounds rotate through the pool instead of repeating. */
  const lastShown = useRef(new Map<string, number>());
  const entries = useMemo(() => {
    const rng = seededRandom(`match:${subject}:${Date.now()}:${round}`);
    const pool = byTopic(GLOSSARY.filter((g) => matches(g.subjectCode)), topic);
    if (pool.length <= PAIRS) return shuffleWith(rng, pool);
    // Today's crossword words are a tiebreaker only: preferring them away used to pin the
    // few remaining terms of a topic into every round.
    const cwIds = new Set(
      generateCrossword(
        pool.map((g) => ({ id: g.id, answer: g.answer, clue: g.clue })),
        `daily:${subject}:${topic ?? 'all'}:${dateKey()}`,
      ).words.map((w) => w.id),
    );
    return pickMatchRound(pool, PAIRS, rng, lastShown.current, cwIds);
  }, [subject, topic, round, scope]);
  useEffect(() => {
    entries.forEach((e) => lastShown.current.set(e.id, round));
  }, [entries]);
  const terms = useMemo(() => shuffleWith(Math.random, entries), [entries]);
  const meanings = useMemo(() => shuffleWith(Math.random, entries), [entries]);

  const [term, setTerm] = useState<string | null>(null);
  const [meaning, setMeaning] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  /** term ids revealed via coin hint (not counted as first-try matches in review) */
  const [hinted, setHinted] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState(false);
  /** term id -> meanings it was wrongly paired with (for the review) */
  const [misses, setMisses] = useState<Record<string, string[]>>({});
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const [xp, setXp] = useState(0);
  const startedAt = useRef(Date.now());
  const recordedRef = useRef(false);

  useEffect(() => {
    setTerm(null);
    setMeaning(null);
    setMatched(new Set());
    setHinted(new Set());
    setMisses({});
    setDone(false);
    setSeconds(0);
    setXp(0);
    startedAt.current = Date.now();
    recordedRef.current = false;
  }, [entries]);

  useEffect(() => {
    if (done || blocked) return;
    const t = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt.current) / 1000)), 500);
    return () => clearInterval(t);
  }, [done, blocked]);

  const finishRound = () => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    const secs = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    setSeconds(secs);
    setDone(true);
    const r = record({ type: 'match_complete', subject, seconds: secs, pairs: entries.length });
    setXp(r.xpGained);
    recordStudyActivity({ questionsAnswered: entries.length, correct: entries.length, seconds: secs });
  };

  useEffect(() => {
    if (!term || !meaning) return;
    if (term === meaning) {
      const next = new Set(matched).add(term);
      setMatched(next);
      setTerm(null);
      setMeaning(null);
      if (next.size === entries.length) finishRound();
      return;
    }
    setWrong(true);
    const wrongMeaning = entries.find((e) => e.id === meaning)?.meaning ?? '';
    setMisses((m) => ({ ...m, [term]: [...(m[term] ?? []), wrongMeaning] }));
    const t = setTimeout(() => {
      setWrong(false);
      setTerm(null);
      setMeaning(null);
    }, 700);
    return () => clearTimeout(t);
  }, [term, meaning]);

  const hintPrice = HINTS.revealLetter.price;
  const unmatched = entries.filter((e) => !matched.has(e.id));
  const canAffordHint = coins >= hintPrice;

  const revealPair = () => {
    if (done || wrong || unmatched.length === 0) return;
    if (!spend(hintPrice)) return;
    const pick = unmatched[Math.floor(Math.random() * unmatched.length)];
    const next = new Set(matched).add(pick.id);
    setMatched(next);
    setHinted((h) => new Set(h).add(pick.id));
    if (term === pick.id) setTerm(null);
    if (meaning === pick.id) setMeaning(null);
    if (next.size === entries.length) finishRound();
  };

  /**
   * Records partial-round XP/coins when leaving before all pairs are matched.
   * `correct` = player-matched pairs excluding coin-hint reveals (`hinted`).
   * `answered` = `correct` + still-unmatched terms that had at least one wrong attempt (`misses`).
   */
  const recordRoundExit = () => {
    if (done || recordedRef.current) return;
    let correct = 0;
    for (const id of matched) if (!hinted.has(id)) correct += 1;
    const missedUnmatched = Object.keys(misses).filter((id) => !matched.has(id) && misses[id].length > 0).length;
    const answered = correct + missedUnmatched;
    if (answered <= 0) return;
    recordedRef.current = true;
    record({ type: 'round_exit', game: 'match', answered, correct });
  };

  const exit = () => {
    recordRoundExit();
    navigate(`/play${query}`);
  };
  const best = progress.best[`match:${subject}`];

  const startNewRound = () => {
    recordRoundExit();
    if (!isPro && remainingFreeQuestions(readDailyActivity()) <= 0) {
      setHitLimit(true);
      return;
    }
    setRound((r) => r + 1);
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

  if (entries.length < 2) {
    return (
      <PageWrapper>
        <GameHeader title="Match" onExit={exit} />
        <NotEnoughItems what="terms" onExit={exit} />
      </PageWrapper>
    );
  }

  const tile = (id: string, selected: boolean) => {
    const isMatched = matched.has(id);
    const isWrong = wrong && selected;
    return `w-full min-h-[52px] text-left rounded-xl border px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
      isMatched
        ? 'border-green-600/40 bg-green-50 text-green-800 dark:bg-green-950/30 dark:text-green-300'
        : isWrong
          ? 'border-red-500 bg-red-50 text-red-800 dark:bg-red-950/30 dark:text-red-300'
          : selected
            ? 'border-blue-500 bg-blue-50 text-slate-900 dark:bg-slate-800 dark:text-slate-50'
            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
    }`;
  };

  const shake = (on: boolean) => (on && !reduceMotion ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 });

  return (
    <PageWrapper>
      <div className="max-w-3xl w-full mx-auto">
        <GameHeader
          title="Match"
          onExit={exit}
          right={
            <>
              <CoinBalance coins={coins} />
              <span className="inline-flex items-center gap-1 text-sm font-semibold tabular-nums text-slate-600 dark:text-slate-300" aria-label={`Time ${fmt(seconds)}`}>
                <Timer className="w-4 h-4" aria-hidden />{fmt(seconds)}
              </span>
            </>
          }
        />

        {done ? (
          <Card className="p-6 max-w-md mx-auto text-center space-y-3">
            <p className="flex items-center justify-center gap-2 font-display font-bold text-xl text-slate-900 dark:text-slate-50">
              <Check className="w-6 h-6 text-green-600" aria-hidden />All {entries.length} pairs matched
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Time {fmt(seconds)}{best !== undefined ? ` · Best ${fmt(best)}` : ''}</p>
            <p className="font-display font-bold text-lg text-blue-600 dark:text-blue-400">+{xp} XP</p>
            <GameReview
              title="Review the pairs"
              items={entries.map((e): ReviewItem => {
                const hadMiss = Boolean(misses[e.id]?.length);
                const usedHint = hinted.has(e.id);
                return {
                  id: e.id,
                  prompt: `${e.answer}: ${e.clue}`,
                  correct: !hadMiss && !usedHint,
                  yourAnswer: usedHint
                    ? 'Revealed with a hint'
                    : hadMiss
                      ? `First paired with "${misses[e.id][0]}"`
                      : 'Matched on the first try',
                  correctAnswer: e.meaning,
                  explanation: `${e.meaning} (${e.reference})`,
                  tag: e.subjectCode,
                };
              })}
            />
            <div className="flex justify-center gap-3 pt-2">
              <Button variant="accent" onClick={startNewRound}>New round</Button>
              <Button variant="secondary" onClick={exit}>Back to Play</Button>
            </div>
          </Card>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">Tap a term, then its meaning.{best !== undefined ? ` Best time: ${fmt(best)}.` : ''}</p>
              <Button
                size="sm"
                variant="secondary"
                onClick={revealPair}
                disabled={wrong || unmatched.length === 0 || !canAffordHint}
                title={canAffordHint ? `Auto-match one pair (${hintPrice} coins)` : `Needs ${hintPrice} coins. Answer questions to earn more.`}
              >
                <Lightbulb className="w-4 h-4 mr-1" aria-hidden />
                Reveal a pair
                <span className="ml-1.5 inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400">
                  <CoinIcon className="w-3.5 h-3.5" />
                  {hintPrice}
                </span>
              </Button>
            </div>
            <div className="grid grid-cols-[2fr_3fr] gap-3">
              <ul className="space-y-2" aria-label="Terms">
                {terms.map((e) => (
                  <li key={e.id}>
                    <motion.button
                      animate={shake(wrong && term === e.id)}
                      transition={{ duration: 0.4 }}
                      className={`${tile(e.id, term === e.id)} font-display font-bold tracking-wide`}
                      disabled={matched.has(e.id) || wrong}
                      aria-pressed={term === e.id}
                      onClick={() => setTerm(term === e.id ? null : e.id)}
                    >
                      {matched.has(e.id) && <Check className="inline w-4 h-4 mr-1 -mt-0.5" aria-label="Matched" />}
                      {e.answer}
                    </motion.button>
                  </li>
                ))}
              </ul>
              <ul className="space-y-2" aria-label="Meanings">
                {meanings.map((e) => (
                  <li key={e.id}>
                    <motion.button
                      animate={shake(wrong && meaning === e.id)}
                      transition={{ duration: 0.4 }}
                      className={tile(e.id, meaning === e.id)}
                      disabled={matched.has(e.id) || wrong}
                      aria-pressed={meaning === e.id}
                      onClick={() => setMeaning(meaning === e.id ? null : e.id)}
                    >
                      {matched.has(e.id) && <Check className="inline w-4 h-4 mr-1 -mt-0.5" aria-label="Matched" />}
                      {wrong && meaning === e.id && <X className="inline w-4 h-4 mr-1 -mt-0.5" aria-label="Not a match" />}
                      {e.meaning}
                    </motion.button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </PageWrapper>
  );
};
export default Match;
