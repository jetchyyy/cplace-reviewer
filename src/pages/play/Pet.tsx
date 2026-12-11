import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bath, Check, Clock, Drumstick, Egg, Flame, Lock, Shirt, Snowflake, Sparkles, ToyBrick } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { GameHeader } from '../../components/play/GameHeader';
import { GameQuestion } from '../../components/play/GameQuestion';
import { HintBar } from '../../components/play/HintBar';
import { NotEnoughItems } from '../../components/play/NotEnoughItems';
import { PetAvatar } from '../../components/play/PetAvatar';
import { UpgradePrompt } from '../../components/plan/UpgradePrompt';
import { FreeQuestionsHint } from '../../components/plan/FreeQuestionsHint';
import { useChoiceHints } from '../../hooks/useChoiceHints';
import { useGameProgress } from '../../hooks/useGameProgress';
import { usePlayFilters } from '../../hooks/usePlayFilters';
import { usePet, usePetRoam } from '../../hooks/usePet';
import { getPool, subjectOf } from '../../data/questionBank';
import { logMistake, recordStudyActivity } from '../../lib/activity';
import { readDailyActivity, remainingFreeQuestions, useFreeLimits } from '../../lib/plan';
import {
  activeSeason, applyCare, availableWardrobe, canWorkOn, createPet, FREEZE_WARNING_MS, isFrozen, isOwned, moodOf, msUntilFreeze, neediest,
  SPECIES, STAGES, stageFor, THAW_NEEDED, wear, WARDROBE,
  type CareAction, type PetSpecies, type PetState, type PetStat, type WardrobeItem,
} from '../../game/pet';
import type { Question } from '../../types';

const STAT_LABEL: Record<PetStat, string> = { fullness: 'Fullness', joy: 'Fun', clean: 'Clean' };
const STAT_COLOR: Record<PetStat, string> = { fullness: 'bg-amber-500', joy: 'bg-pink-500', clean: 'bg-sky-500' };
const NEED_TEXT: Record<PetStat, string> = { fullness: 'is hungry', joy: 'is bored', clean: 'needs a bath' };
type StatAction = Exclude<CareAction, 'hatch' | 'dress' | 'thaw'>;
const ACTIONS: { id: StatAction; label: string; icon: typeof Drumstick }[] = [
  { id: 'feed', label: 'Feed', icon: Drumstick },
  { id: 'play', label: 'Play', icon: ToyBrick },
  { id: 'clean', label: 'Bathe', icon: Bath },
];
const stageName = (id: string) => STAGES.find((s) => s.id === id)?.name ?? id;

function hoursLeft(ms: number): string {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function successText(pet: PetState, action: CareAction, unlocked: WardrobeItem | null, item?: WardrobeItem): string {
  switch (action) {
    case 'hatch': return `The egg wiggles. ${pet.name} is getting closer to hatching!`;
    case 'feed': return `${pet.name} gobbled it up. Yum!`;
    case 'play': return `${pet.name} had a blast playing with you.`;
    case 'clean': return `${pet.name} is squeaky clean.`;
    case 'thaw':
      return isFrozen(pet)
        ? `The ice is cracking: ${pet.thaw}/${THAW_NEEDED}. Keep going!`
        : `${pet.name} is warm again! Remember to feed it every day.`;
    case 'dress':
      if (unlocked) return `Unlocked: ${unlocked.name}! ${pet.name} put it on.`;
      return item ? `${item.name}: ${pet.unlock[item.id] ?? 0}/${item.cost} answers. Keep going!` : 'Nice!';
  }
}

interface Turn {
  seq: number;
  action: CareAction;
  itemId?: string;
  question: Question;
  result: null | { correct: boolean; text: string };
}

export const Pet: React.FC = () => {
  const navigate = useNavigate();
  // The pet asks general questions: every subject in the track, ignoring the Play filters.
  const { query, scope } = usePlayFilters();
  const { record } = useGameProgress();
  const { isPro, remainingQuestions, dailyLimit } = useFreeLimits();
  const pool = useMemo(() => getPool('ALL', 'all', null, scope), [scope]);

  const { pet, save: commit } = usePet();
  const [roam, setRoam] = usePetRoam();
  const [params, setParams] = useSearchParams();
  const [turn, setTurn] = useState<Turn | null>(null);
  const [hitLimit, setHitLimit] = useState(false);
  const [bounce, setBounce] = useState(0);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  const comboRef = useRef(0);
  const recentRef = useRef<string[]>([]);
  const shownAt = useRef(0);
  const turnSeqRef = useRef(0);

  const exit = () => navigate(`/play${query}`);

  const nextQuestion = (): Question => {
    const fresh = pool.filter((q) => !recentRef.current.includes(q.id));
    const from = fresh.length ? fresh : pool;
    const q = from[Math.floor(Math.random() * from.length)];
    recentRef.current = [...recentRef.current, q.id].slice(-Math.min(20, Math.max(0, pool.length - 1)));
    return q;
  };

  const startTurn = (action: CareAction, itemId?: string) => {
    if (!isPro && remainingFreeQuestions(readDailyActivity()) <= 0) {
      setHitLimit(true);
      return;
    }
    shownAt.current = Date.now();
    setCelebrate(null);
    turnSeqRef.current += 1;
    setTurn({ seq: turnSeqRef.current, action, itemId, question: nextQuestion(), result: null });
  };

  // The roaming buddy links to /play/pet?do=feed (or thaw) to jump straight into a question.
  const requested = params.get('do');
  useEffect(() => {
    if (!requested || !pet || turn || pool.length === 0) return;
    const action: CareAction | null = isFrozen(pet) ? 'thaw' : stageFor(pet.growth).stage === 'egg' ? 'hatch'
      : requested === 'feed' || requested === 'play' || requested === 'clean' ? requested : null;
    const next = new URLSearchParams(params);
    next.delete('do');
    setParams(next, { replace: true });
    if (action) startTurn(action);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested, pet === null]);

  const onAnswered = (correct: boolean, chosenIdx: number) => {
    if (!pet || !turn) return;
    const q = turn.question;
    const category = q.category ?? 'theory';
    const r = applyCare(pet, turn.action, { correct, category }, { itemId: turn.itemId });
    commit(r.pet);

    comboRef.current = correct ? comboRef.current + 1 : 0;
    record({ type: 'answer', subject: subjectOf(q.id), category, correct, combo: comboRef.current, source: 'pet' });
    recordStudyActivity({ questionsAnswered: 1, correct: correct ? 1 : 0, seconds: (Date.now() - shownAt.current) / 1000 });
    if (!correct) logMistake({ questionId: q.id, subjectCode: subjectOf(q.id), userAnswer: chosenIdx });

    const item = WARDROBE.find((w) => w.id === turn.itemId);
    const text = correct
      ? successText(r.pet, turn.action, r.unlocked, item)
      : `${pet.name} is still waiting. Read the explanation, then try another one.`;
    if (correct) setBounce((b) => b + 1);
    if (turn.action === 'thaw' && correct && !isFrozen(r.pet)) setCelebrate(`${pet.name} thawed out!`);
    if (r.grewTo) setCelebrate(r.grewTo === 'baby' ? `${pet.name} hatched!` : `${pet.name} grew into a ${stageName(r.grewTo)}!`);
    setTurn({ ...turn, result: { correct, text } });
  };

  const turnQ = turn?.question;
  const clue = turnQ ? (turnQ.reference ? `Reference: ${turnQ.reference}` : undefined) : undefined;
  const hints = useChoiceHints(
    turn ? `${turn.seq}:${turn.question.id}` : 'none',
    turnQ?.options.length ?? 0,
    turnQ?.answer ?? -1,
    Boolean(clue),
  );

  if (pool.length === 0) {
    return (
      <PageWrapper>
        <GameHeader title="Study Buddy" onExit={exit} />
        <NotEnoughItems what="questions" onExit={exit} />
      </PageWrapper>
    );
  }

  if (!pet) return <Adopt onAdopt={(name, species) => commit(createPet(name, species))} onExit={exit} />;

  const { stage, name: stageLabel, next, progress } = stageFor(pet.growth);
  const mood = moodOf(pet);
  const need = neediest(pet);
  const isEgg = stage === 'egg';
  const frozen = isFrozen(pet);
  const freezeIn = msUntilFreeze(pet);
  const freezeSoon = freezeIn !== null && freezeIn <= FREEZE_WARNING_MS;
  const nextAction = (last: CareAction): CareAction =>
    isEgg ? 'hatch' : frozen ? 'thaw' : last === 'hatch' || last === 'thaw' ? 'feed' : last;
  const outOfQuestions = !isPro && (hitLimit || remainingQuestions <= 0);

  return (
    <PageWrapper>
      <div className="max-w-5xl w-full mx-auto">
        <GameHeader title="Study Buddy" onExit={exit} right={<FreeQuestionsHint />} />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-2 p-5 md:p-6 flex flex-col items-center text-center">
            <PetAvatar species={pet.species} stage={stage} mood={mood} wearing={pet.wearing} size={200} bounceKey={bounce} frozen={frozen} />
            <p className="mt-3 font-display font-bold text-xl text-slate-900 dark:text-slate-50">{pet.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {stageLabel}
              {!isEgg && ` · ${frozen ? 'Frozen' : mood === 'happy' ? 'Happy' : mood === 'sad' ? 'Needs you' : 'Doing okay'}`}
            </p>
            {freezeSoon && !turn && (
              <p role="status" className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sky-100 dark:bg-sky-900/40 px-3 py-1 text-sm font-semibold text-sky-800 dark:text-sky-200">
                <Clock className="w-4 h-4" aria-hidden />Feed {pet.name} within {hoursLeft(freezeIn)} or it will freeze
              </p>
            )}
            {celebrate && (
              <p role="status" className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-900/40 px-3 py-1 text-sm font-semibold text-amber-800 dark:text-amber-200">
                <Sparkles className="w-4 h-4" aria-hidden />{celebrate}
              </p>
            )}

            <div className="w-full mt-5">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                <span>Growth</span>
                <span>{next ? `${pet.growth}/${next.minGrowth} to ${next.name}` : 'Fully grown'}</span>
              </div>
              <Bar value={progress * 100} color="bg-blue-600" label="Growth" />
            </div>

            {!isEgg && (
              <div className="w-full mt-4 space-y-3">
                {(['fullness', 'joy', 'clean'] as PetStat[]).map((s) => (
                  <div key={s}>
                    <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      <span>{STAT_LABEL[s]}</span>
                      <span className="tabular-nums">{Math.round(pet[s])}%</span>
                    </div>
                    <Bar value={pet[s]} color={STAT_COLOR[s]} label={STAT_LABEL[s]} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="lg:col-span-3 space-y-6">
            {turn ? (
              <div>
                <p className="mb-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Answer correctly to {turn.action === 'hatch' ? 'warm the egg' : turn.action === 'thaw' ? `melt the ice (${pet.thaw}/${THAW_NEEDED})` : turn.action === 'dress' ? 'earn the outfit' : `${ACTIONS.find((a) => a.id === turn.action)?.label.toLowerCase()} ${pet.name}`}.
                </p>
                <GameQuestion
                  key={turn.seq}
                  question={turn.question}
                  onAnswered={onAnswered}
                  compact
                  removedOptions={hints.removed}
                  hintSlot={<HintBar hints={hints} clue={clue} disabled={turn.result !== null} />}
                />
                {turn.result && (
                  <Card className="p-4 mt-4" borderType={turn.result.correct ? 'success' : 'slate'}>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{turn.result.text}</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {!(turn.action === 'dress' && turn.itemId && isOwned(pet, turn.itemId)) && (
                        <Button variant="accent" autoFocus onClick={() => startTurn(nextAction(turn.action), turn.itemId)}>
                          Another question
                        </Button>
                      )}
                      <Button variant="secondary" onClick={() => setTurn(null)}>Done</Button>
                    </div>
                  </Card>
                )}
              </div>
            ) : outOfQuestions ? (
              <UpgradePrompt
                title="Daily question limit reached"
                message={`${pet.name} needs questions to be cared for. You've used all ${dailyLimit} free questions today; they reset at midnight, or go Pro for unlimited.`}
              />
            ) : frozen ? (
              <Card className="p-5 md:p-6" borderType="accent">
                <p className="flex items-center gap-2 font-display font-bold text-lg text-slate-900 dark:text-slate-50">
                  <Snowflake className="w-5 h-5 text-sky-500" aria-hidden />{pet.name} froze!
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {pet.name} went a whole day without food and turned into an ice block. Answer {THAW_NEEDED} questions correctly to melt the ice.
                  It can't eat, play, grow or dress up until it's thawed.
                </p>
                <div className="mt-3 flex gap-1.5" aria-label={`${pet.thaw} of ${THAW_NEEDED} answers`}>
                  {Array.from({ length: THAW_NEEDED }, (_, i) => (
                    <span key={i} className={`h-2.5 flex-1 rounded-full ${i < pet.thaw ? 'bg-orange-500' : 'bg-sky-200 dark:bg-sky-900'}`} />
                  ))}
                </div>
                <Button variant="accent" className="mt-4 w-full" onClick={() => startTurn('thaw')}>
                  <Flame className="w-4 h-4" aria-hidden />Thaw {pet.name}
                </Button>
              </Card>
            ) : (
              <Card className="p-5 md:p-6">
                <p className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
                  {isEgg ? 'Help your egg hatch' : need ? `${pet.name} ${NEED_TEXT[need]}` : `${pet.name} is doing great`}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Every action starts with a question from any of your subjects. Get it right to care for {pet.name}; problems count double toward growth.
                  {!isEgg && ` Feed ${pet.name} at least once a day or it will freeze.`}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {isEgg ? (
                    <Button variant="accent" className="col-span-3" onClick={() => startTurn('hatch')}>
                      <Egg className="w-4 h-4" aria-hidden />Warm the egg
                    </Button>
                  ) : (
                    ACTIONS.map(({ id, label, icon: Icon }) => (
                      <Button key={id} variant={need === STAT_FOR[id] ? 'accent' : 'primary'} onClick={() => startTurn(id)}>
                        <Icon className="w-4 h-4" aria-hidden />{label}
                      </Button>
                    ))
                  )}
                </div>
              </Card>
            )}

            <label className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 cursor-pointer">
              <span>
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show {pet.name} around the app</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{pet.name} waits in the corner of every page and tells you when it's hungry.</span>
              </span>
              <input type="checkbox" className="h-5 w-5 accent-blue-600 shrink-0" checked={roam} onChange={(e) => setRoam(e.target.checked)} />
            </label>

            <Wardrobe pet={pet} disabled={frozen || (!!turn && !turn.result)} onEarn={(id) => startTurn('dress', id)} onWear={(slot, id) => commit(wear(pet, slot, id))} />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

const STAT_FOR: Record<StatAction, PetStat> = { feed: 'fullness', play: 'joy', clean: 'clean' };

const Bar: React.FC<{ value: number; color: string; label: string }> = ({ value, color, label }) => (
  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
    <div className={`h-full rounded-full ${color} transition-[width] duration-500`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
  </div>
);

const Wardrobe: React.FC<{
  pet: PetState;
  disabled: boolean;
  onEarn(itemId: string): void;
  onWear(slot: WardrobeItem['slot'], itemId: string | null): void;
}> = ({ pet, disabled, onEarn, onWear }) => {
  const today = new Date();
  const isEgg = stageFor(pet.growth).stage === 'egg';
  const available = availableWardrobe(today);
  const availableIds = new Set(available.map((item) => item.id));
  const visibleItems = WARDROBE.filter((item) => availableIds.has(item.id) || isOwned(pet, item.id));
  const seasonalLabels = Array.from(
    new Set(
      available
        .map((item) => activeSeason(item, today)?.label)
        .filter((label): label is string => Boolean(label)),
    ),
  );

  return (
    <Card className="p-5 md:p-6">
      {seasonalLabels.length > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden />
          <span>{seasonalLabels.join(' & ')} outfits are available now — unlock them to keep forever!</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Shirt className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden />
        <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">Wardrobe</h2>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        {isEgg ? 'Hatch your egg to start dressing up.' : 'Earn outfits by answering questions. Owned outfits are free to swap.'}
      </p>
      <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visibleItems.map((item) => {
          const owned = isOwned(pet, item.id);
          const wearing = pet.wearing[item.slot] === item.id;
          const workable = canWorkOn(pet, item.id, today);
          const have = pet.unlock[item.id] ?? 0;
          const seasonInfo = activeSeason(item, today);
          const seasonLabel =
            seasonInfo?.label ?? (Array.isArray(item.season) ? item.season[0]?.label : item.season?.label);
          const leavingSoon = Boolean(seasonInfo && !owned && seasonInfo.daysLeft <= 5);
          return (
            <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{item.name}</p>
                {seasonLabel && (
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    <span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
                      {seasonLabel}
                    </span>
                    {leavingSoon && (
                      <span className="inline-flex items-center rounded-full bg-rose-100 dark:bg-rose-900/40 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-200">
                        Leaving soon
                      </span>
                    )}
                  </div>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {owned ? (wearing ? 'Wearing' : 'Owned') : workable ? `${have}/${item.cost} correct answers` : `Unlocks at ${stageName(item.minStage)}`}
                </p>
              </div>
              {owned ? (
                <Button size="sm" variant={wearing ? 'secondary' : 'primary'} onClick={() => onWear(item.slot, wearing ? null : item.id)}>
                  {wearing ? 'Take off' : <><Check className="w-4 h-4" aria-hidden />Wear</>}
                </Button>
              ) : workable ? (
                <Button size="sm" variant="accent" disabled={disabled} onClick={() => onEarn(item.id)}>Earn</Button>
              ) : (
                <Lock className="w-4 h-4 text-slate-400 shrink-0" aria-label="Locked" />
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

const Adopt: React.FC<{ onAdopt(name: string, species: PetSpecies): void; onExit(): void }> = ({ onAdopt, onExit }) => {
  const [species, setSpecies] = useState<PetSpecies>('chick');
  const [name, setName] = useState('');
  return (
    <PageWrapper>
      <GameHeader title="Study Buddy" onExit={onExit} />
      <Card className="p-6 max-w-2xl mx-auto">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50 text-center">Adopt a study buddy</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 text-center">
          It starts as an egg. Answer questions to hatch it, feed it, play with it and dress it up. Once it hatches, feed it every day or it will freeze.
        </p>
        <div role="radiogroup" aria-label="Choose a buddy" className="mt-5 grid grid-cols-3 gap-3">
          {SPECIES.map((s) => (
            <button
              key={s.id}
              role="radio"
              aria-checked={species === s.id}
              onClick={() => setSpecies(s.id)}
              className={`rounded-2xl border-2 p-3 flex flex-col items-center text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                species === s.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <PetAvatar species={s.id} stage="baby" mood="happy" size={96} />
              <span className="mt-1 font-semibold text-sm text-slate-900 dark:text-slate-50">{s.name}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">{s.blurb}</span>
            </button>
          ))}
        </div>
        <form
          className="mt-5 flex flex-col sm:flex-row gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            onAdopt(name, species);
          }}
        >
          <label className="sr-only" htmlFor="pet-name">Name</label>
          <input
            id="pet-name"
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            placeholder="Give it a name"
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button type="submit" variant="accent">Adopt</Button>
        </form>
      </Card>
    </PageWrapper>
  );
};

export default Pet;
