import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Flame, Heart, ShieldAlert, Skull, Swords, Target, Trophy } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { GameQuestion } from '../../components/play/GameQuestion';
import { GameReview } from '../../components/play/GameReview';
import { HintBar } from '../../components/play/HintBar';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { FreeQuestionsHint } from '../../components/plan/FreeQuestionsHint';
import type { ReviewItem } from '../../game/review';
import {
  applyBossAnswer,
  createBossBattle,
  getBossForSubject,
  PLAYER_MAX_HEARTS,
  PROBLEM_BASE_DAMAGE,
  THEORY_BASE_DAMAGE,
  type BossArchetype,
  type BossBattleState,
} from '../../game/boss';
import { useChoiceHints } from '../../hooks/useChoiceHints';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { getPool, subjectOf } from '../../data/questionBank';
import { logMistake, recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import { shuffleArray } from '../../lib/utils';
import { BADGES } from '../../game/badges';
import type { Mission } from '../../game/missions';
import type { Question } from '../../types';

type Phase = 'setup' | 'play' | 'victory' | 'defeat';

interface HitFeedback {
  id: number;
  kind: 'damage' | 'hurt';
  amount: number;
  resisted: boolean;
  enteredEnraged: boolean;
}

const BossEmblem: React.FC<{ archetype: BossArchetype; enraged: boolean }> = ({ archetype, enraged }) => {
  const stroke = enraged ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400';
  const fillSoft = enraged ? 'text-red-500/15 dark:text-red-400/20' : 'text-blue-500/15 dark:text-blue-400/20';

  return (
    <svg
      viewBox="0 0 80 80"
      className="w-16 h-16 sm:w-20 sm:h-20 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="72"
        height="72"
        rx="18"
        className={`${fillSoft} fill-current`}
      />
      <rect
        x="4"
        y="4"
        width="72"
        height="72"
        rx="18"
        strokeWidth="2"
        className={`${stroke} stroke-current opacity-40`}
      />
      {archetype === 'crown' && (
        <g className={`${stroke} stroke-current`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 54L22 28L33 40L40 22L47 40L58 28L62 54H18Z" />
          <path d="M22 60H58" />
          <circle cx="40" cy="46" r="3" className="fill-current" />
        </g>
      )}
      {archetype === 'scales' && (
        <g className={`${stroke} stroke-current`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 18V60" />
          <path d="M28 60H52" />
          <path d="M20 34L60 24" />
          <path d="M20 34L14 48H26L20 34Z" />
          <path d="M60 24L54 38H66L60 24Z" />
        </g>
      )}
      {archetype === 'hydra' && (
        <g className={`${stroke} stroke-current`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 60V34" />
          <path d="M40 46C31 46 25 40 23 28" />
          <path d="M40 46C49 46 55 40 57 28" />
          <polygon points="40,18 34,30 46,30" />
          <polygon points="23,20 17,30 29,30" />
          <polygon points="57,20 51,30 63,30" />
          <path d="M28 60H52" />
        </g>
      )}
      {archetype === 'eye' && (
        <g className={`${stroke} stroke-current`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 40C21 27 30 22 40 22C50 22 59 27 66 40C59 53 50 58 40 58C30 58 21 53 14 40Z" />
          <circle cx="40" cy="40" r="9" />
          <circle cx="40" cy="40" r="3" className="fill-current" />
        </g>
      )}
      {archetype === 'seal' && (
        <g className={`${stroke} stroke-current`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="40,15 47,22 57,22 57,32 64,39 57,46 57,56 47,56 40,63 33,56 23,56 23,46 16,39 23,32 23,22 33,22" />
          <path d="M32 39H48" />
          <path d="M40 31V47" />
        </g>
      )}
      {archetype === 'gavel' && (
        <g className={`${stroke} stroke-current`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 30L36 18L48 30L36 42L24 30Z" />
          <path d="M42 36L58 52" />
          <path d="M18 58H46" />
          <path d="M22 52H42" />
        </g>
      )}
      {archetype === 'gear' && (
        <g className={`${stroke} stroke-current`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="11" />
          <path d="M40 16V23M40 57V64M16 40H23M57 40H64M23 23L28 28M52 52L57 57M57 23L52 28M28 52L23 57" />
          <path d="M35 40L39 44L46 35" />
        </g>
      )}
    </svg>
  );
};

export const BossBattle: React.FC = () => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { subject, type, topic, query, scope } = usePlayFilters();
  const { record } = useGameProgress();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const pool = useMemo(() => getPool(subject, type, topic, scope), [subject, type, topic, scope]);
  const previewBoss = useMemo(() => getBossForSubject(subject), [subject]);

  const [phase, setPhase] = useState<Phase>('setup');
  const [hitLimit, setHitLimit] = useState(false);
  const [battle, setBattle] = useState<BossBattleState>(() => createBossBattle(subject));
  const [deck, setDeck] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [turnKey, setTurnKey] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [hitFeedback, setHitFeedback] = useState<HitFeedback | null>(null);
  const [xp, setXp] = useState(0);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [review, setReview] = useState<ReviewItem[]>([]);

  const startedAt = useRef(0);
  const initialRemainingRef = useRef(remainingQuestions);
  const loggedRef = useRef(false);
  const hitSeqRef = useRef(0);

  const logRunActivity = (count: number, correct: number) => {
    if (loggedRef.current || count <= 0) return;
    loggedRef.current = true;
    recordStudyActivity({ questionsAnswered: count, correct, seconds: (Date.now() - startedAt.current) / 1000 });
  };

  const exit = () => {
    if (phase === 'play') logRunActivity(review.length, battle.correctCount);
    navigate(`/play${query}`);
  };

  const absorb = (r: { xpGained: number; completedMissions: Mission[]; newBadges: string[] }) => {
    setXp((v) => v + r.xpGained);
    if (r.completedMissions.length) setMissions((m) => [...m, ...r.completedMissions]);
    if (r.newBadges.length) setBadges((b) => [...b, ...r.newBadges]);
  };

  const start = () => {
    const freshRemaining = remainingFreeQuestions(readDailyActivity());
    if (!isPro && freshRemaining <= 0) {
      setHitLimit(true);
      return;
    }
    initialRemainingRef.current = freshRemaining;
    loggedRef.current = false;
    setHitLimit(false);
    setBattle(createBossBattle(subject));
    setDeck(shuffleArray(pool));
    setIdx(0);
    setTurnKey((k) => k + 1);
    setAnswered(false);
    setHitFeedback(null);
    setXp(0);
    setMissions([]);
    setBadges([]);
    setReview([]);
    startedAt.current = Date.now();
    setPhase('play');
  };

  const onAnswered = (correct: boolean, chosenIdx: number) => {
    const q = deck[idx];
    const category = q.category ?? 'theory';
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

    const res = applyBossAnswer(battle, correct, category);
    setBattle(res.state);
    hitSeqRef.current += 1;
    setHitFeedback({
      id: hitSeqRef.current,
      kind: correct ? 'damage' : 'hurt',
      amount: res.damageDealt,
      resisted: res.resistedByEnrage,
      enteredEnraged: res.enteredEnraged,
    });

    if (!correct) {
      logMistake({ questionId: q.id, subjectCode: subjectOf(q.id), userAnswer: chosenIdx });
    }
    absorb(record({
      type: 'answer',
      subject: subjectOf(q.id),
      category,
      correct,
      combo: res.state.combo,
      source: 'boss',
    }));
    setAnswered(true);
  };

  const next = () => {
    if (battle.outcome === 'victory') {
      absorb(record({ type: 'boss_win', subject }));
      logRunActivity(battle.answeredCount, battle.correctCount);
      setPhase('victory');
      return;
    }
    if (battle.outcome === 'defeat') {
      logRunActivity(battle.answeredCount, battle.correctCount);
      setPhase('defeat');
      return;
    }

    if (!isPro && battle.answeredCount >= initialRemainingRef.current) {
      logRunActivity(battle.answeredCount, battle.correctCount);
      setHitLimit(true);
      return;
    }

    if (idx < deck.length - 1) {
      setIdx(idx + 1);
    } else {
      const currentId = deck[idx]?.id;
      const reshuffled = shuffleArray(pool);
      if (reshuffled.length > 1 && reshuffled[0].id === currentId) {
        [reshuffled[0], reshuffled[1]] = [reshuffled[1], reshuffled[0]];
      }
      setDeck(reshuffled);
      setIdx(0);
    }
    setTurnKey((k) => k + 1);
    setAnswered(false);
  };

  const currentQ = phase === 'play' ? deck[idx] : undefined;
  const clue = currentQ ? (currentQ.reference ? `Reference: ${currentQ.reference}` : undefined) : undefined;
  const hints = useChoiceHints(
    currentQ ? `${turnKey}:${currentQ.id}` : 'none',
    currentQ?.options.length ?? 0,
    currentQ?.answer ?? -1,
    Boolean(clue),
  );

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

  if (pool.length === 0) {
    return (
      <PageWrapper>
        <GameHeader title="Boss Battle" onExit={exit} />
        <NotEnoughItems what="questions" onExit={exit} />
      </PageWrapper>
    );
  }

  if (phase === 'setup') {
    return (
      <PageWrapper>
        <GameHeader title="Boss Battle" onExit={exit} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-5">
          <div className="flex flex-col items-center gap-3">
            <BossEmblem archetype={previewBoss.archetype} enraged={false} />
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                {subject === 'ALL' ? 'All Subjects' : subject} · {previewBoss.maxHp} HP
              </span>
              <h2 className="mt-2 font-display font-bold text-2xl text-slate-900 dark:text-slate-50">
                {previewBoss.name}
              </h2>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{previewBoss.title}</p>
            </div>
            <p className="text-sm italic text-slate-600 dark:text-slate-300">“{previewBoss.taunt}”</p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 text-left text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <p>
              <strong className="text-slate-900 dark:text-slate-100">Deal damage:</strong> Theory deals {THEORY_BASE_DAMAGE}, Problems deal {PROBLEM_BASE_DAMAGE}, plus +5 per combo step.
            </p>
            <p>
              <strong className="text-slate-900 dark:text-slate-100">Survive:</strong> You have {PLAYER_MAX_HEARTS} hearts. Wrong answers cost 1 heart and reset your combo.
            </p>
            <p>
              <strong className="text-slate-900 dark:text-slate-100">Enraged phase:</strong> Below 30% HP, the boss hardens and takes 30% less damage.
            </p>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pool.length} questions match your current filters.
          </p>

          <div className="flex justify-center">
            <Button variant="accent" onClick={start} className="gap-2">
              <Swords className="w-4 h-4" aria-hidden />
              Challenge Boss
            </Button>
          </div>
          <FreeQuestionsHint />
        </Card>
      </PageWrapper>
    );
  }

  if (phase === 'victory' || phase === 'defeat') {
    const isVictory = phase === 'victory';
    const badgeNames = badges.map((id) => BADGES.find((b) => b.id === id)?.name ?? id);
    return (
      <PageWrapper>
        <GameHeader title={isVictory ? 'Boss defeated!' : 'Defeated'} onExit={exit} />
        <Card className="p-6 max-w-md mx-auto text-center space-y-4" borderType={isVictory ? 'success' : 'danger'}>
          <div className="flex justify-center">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                isVictory
                  ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400'
              }`}
            >
              {isVictory ? <Trophy className="w-7 h-7" aria-hidden /> : <Skull className="w-7 h-7" aria-hidden />}
            </div>
          </div>

          <div>
            <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-slate-50">
              {isVictory ? `${battle.boss.name} fell!` : `${battle.boss.name} prevailed`}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {isVictory
                ? `${battle.hearts}/${battle.maxHearts} hearts remaining · ${battle.totalDamage} total damage`
                : `${battle.bossHp}/${battle.boss.maxHp} HP remaining`}
            </p>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300">
            {battle.correctCount}/{battle.answeredCount} correct · best combo {battle.bestCombo}
          </p>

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

          <GameReview items={review} />

          <div className="flex justify-center gap-3 pt-2">
            <Button variant="accent" onClick={start}>
              {isVictory ? 'Battle again' : 'Try again'}
            </Button>
            <Button variant="secondary" onClick={exit}>Back to Play</Button>
          </div>
        </Card>
      </PageWrapper>
    );
  }

  const hpPct = Math.max(0, Math.min(100, (battle.bossHp / battle.boss.maxHp) * 100));
  const hpBarColor = battle.enraged
    ? 'bg-red-600 dark:bg-red-500'
    : hpPct <= 60
      ? 'bg-amber-500 dark:bg-amber-400'
      : 'bg-blue-500 dark:bg-blue-400';

  const bossHitShake =
    !prefersReducedMotion && hitFeedback?.kind === 'damage'
      ? { x: [0, -10, 10, -7, 7, -3, 0] }
      : { x: 0 };

  const heartHurtShake =
    !prefersReducedMotion && hitFeedback?.kind === 'hurt'
      ? { x: [0, -5, 5, -3, 3, 0] }
      : { x: 0 };

  const nextLabel =
    battle.outcome === 'victory'
      ? 'Claim victory'
      : battle.outcome === 'defeat'
        ? 'See results'
        : 'Next question';

  return (
    <PageWrapper>
      <div className="max-w-3xl w-full mx-auto space-y-4">
        <GameHeader
          title="Boss Battle"
          onExit={exit}
          right={
            <>
              <motion.div
                key={hitFeedback?.kind === 'hurt' ? `hurt-${hitFeedback.id}` : 'hearts'}
                animate={heartHurtShake}
                transition={{ duration: 0.35 }}
                className="inline-flex items-center gap-1"
                aria-label={`${battle.hearts} of ${battle.maxHearts} hearts remaining`}
              >
                {Array.from({ length: battle.maxHearts }, (_, i) => (
                  <Heart
                    key={i}
                    className={`w-4 h-4 transition-colors ${
                      i < battle.hearts
                        ? 'text-red-500 fill-red-500'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                    aria-hidden
                  />
                ))}
              </motion.div>
              <span
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400"
                aria-label={`Combo ${battle.combo}`}
              >
                <Flame className="w-4 h-4" aria-hidden />x{battle.combo}
              </span>
            </>
          }
        />

        <motion.div
          key={hitFeedback?.kind === 'damage' ? `hit-${hitFeedback.id}` : 'boss-card'}
          animate={bossHitShake}
          transition={{ duration: 0.4 }}
        >
          <Card
            className={`relative overflow-hidden p-4 sm:p-5 ${
              battle.enraged ? 'ring-1 ring-red-500/40 dark:ring-red-400/30' : ''
            }`}
            borderType={battle.enraged ? 'danger' : 'slate'}
          >
            <div className="flex items-center gap-4">
              <div className="relative">
                <BossEmblem archetype={battle.boss.archetype} enraged={battle.enraged} />
                <AnimatePresence>
                  {hitFeedback?.kind === 'damage' && (
                    <motion.span
                      key={hitFeedback.id}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 0.9 }}
                      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -28, scale: 1.1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.9, ease: 'easeOut' }}
                      className="pointer-events-none absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-xs font-display font-bold bg-blue-600 text-white shadow-sm whitespace-nowrap"
                    >
                      -{hitFeedback.amount}{hitFeedback.resisted ? ' (Resisted)' : ''}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-50 truncate">
                      {battle.boss.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{battle.boss.title}</p>
                  </div>
                  {battle.enraged && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300">
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden />
                      Enraged · -30% dmg
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className={battle.enraged ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-300'}>
                      HP
                    </span>
                    <span className="tabular-nums text-slate-700 dark:text-slate-200">
                      {battle.bossHp} / {battle.boss.maxHp}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${battle.boss.name} HP`}
                    aria-valuenow={battle.bossHp}
                    aria-valuemin={0}
                    aria-valuemax={battle.boss.maxHp}
                    className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${hpBarColor}`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300" role="status">
                  {answered && hitFeedback?.kind === 'damage'
                    ? hitFeedback.enteredEnraged
                      ? `Direct hit for ${hitFeedback.amount} damage! ${battle.boss.enragedTaunt}`
                      : hitFeedback.resisted
                        ? `Boss armor absorbed part of the blow — ${hitFeedback.amount} damage dealt.`
                        : `Direct hit! You dealt ${hitFeedback.amount} damage.`
                    : answered && hitFeedback?.kind === 'hurt'
                      ? `${battle.boss.name} counterattacks! You lost a heart.`
                      : battle.enraged
                        ? battle.boss.enragedTaunt
                        : battle.boss.taunt}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <GameQuestion
          key={turnKey}
          question={deck[idx]}
          onAnswered={onAnswered}
          removedOptions={hints.removed}
          hintSlot={<HintBar hints={hints} clue={clue} disabled={answered} />}
        />

        {answered && (
          <div className="flex justify-end">
            <Button variant="accent" onClick={next} autoFocus>
              {nextLabel}
            </Button>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default BossBattle;
