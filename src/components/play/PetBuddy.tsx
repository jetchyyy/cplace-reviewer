import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Snowflake, X } from 'lucide-react';
import { PetAvatar } from './PetAvatar';
import { usePet, usePetRoam } from '../../hooks/usePet';
import { FREEZE_WARNING_MS, isFrozen, moodOf, msUntilFreeze, neediest, stageFor, THAW_NEEDED, type PetStat } from '../../game/pet';

/** Pages where the buddy would cover answers or distract: games, quizzes, exams and its own page. */
const HIDDEN_PREFIXES = ['/play/', '/quiz', '/mock-exam', '/practice'];

const NEED_LINE: Record<PetStat, string> = { fullness: "I'm hungry!", joy: "I'm bored. Play with me?", clean: 'I need a bath!' };
const CHEERS = [
  "Let's study!",
  'One more question?',
  'You got this!',
  'Board-ready soon!',
  'Take a break if you need one.',
  'Debits on the left!',
];

function hoursLeft(ms: number): string {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** The Study Buddy, waiting in the corner of every page (like a desk pet). Tap it to check in. */
export const PetBuddy: React.FC = () => {
  const { pet } = usePet();
  const [roam, setRoam] = usePetRoam();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [cheer, setCheer] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const hidden = !pet || !roam || HIDDEN_PREFIXES.some((p) => pathname.startsWith(p));

  // Say something friendly for a few seconds when you arrive on a page.
  useEffect(() => {
    setOpen(false);
    if (hidden) return;
    const line = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    const show = window.setTimeout(() => setCheer(line), 1200);
    const hide = window.setTimeout(() => setCheer(null), 5200);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [pathname, hidden]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const status = useMemo(() => {
    if (!pet) return null;
    const { stage, name: stageName } = stageFor(pet.growth);
    const frozen = isFrozen(pet);
    const freezeIn = msUntilFreeze(pet);
    const need = neediest(pet);
    let line: string | null = null;
    let urgent = false;
    if (stage === 'egg') line = 'Warm me up so I can hatch!';
    else if (frozen) {
      line = `Brrr! I'm frozen. ${THAW_NEEDED - pet.thaw} right answers to thaw me.`;
      urgent = true;
    } else if (freezeIn !== null && freezeIn <= FREEZE_WARNING_MS) {
      line = `Feed me within ${hoursLeft(freezeIn)} or I'll freeze!`;
      urgent = true;
    } else if (need) line = NEED_LINE[need];
    return { stage, stageName, frozen, line, urgent, mood: moodOf(pet) };
  }, [pet]);

  if (hidden || !pet || !status) return null;

  const bubble = status.urgent ? status.line : cheer ?? status.line;
  const careAction = status.frozen ? 'thaw' : 'feed';

  return (
    <div
      ref={panelRef}
      className="fixed right-3 md:right-6 bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] md:bottom-6 z-30 flex flex-col items-end gap-2 print:hidden"
    >
      {open && (
        <div
          role="dialog"
          aria-label={`${pet.name}, your Study Buddy`}
          className="w-64 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display font-bold text-slate-900 dark:text-slate-50 truncate">{pet.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {status.stageName}
                {status.stage !== 'egg' && ` · ${status.frozen ? 'Frozen' : status.mood === 'happy' ? 'Happy' : status.mood === 'sad' ? 'Needs you' : 'Doing okay'}`}
              </p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close" className="p-1.5 -m-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>

          {status.stage !== 'egg' && !status.frozen && (
            <div className="mt-3 space-y-1.5">
              {([['fullness', 'Fullness', 'bg-amber-500'], ['joy', 'Fun', 'bg-pink-500'], ['clean', 'Clean', 'bg-sky-500']] as const).map(([k, label, color]) => (
                <div key={k} className="flex items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span className="w-14">{label}</span>
                  <span className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <span className={`block h-full rounded-full ${color}`} style={{ width: `${Math.round(pet[k])}%` }} />
                  </span>
                </div>
              ))}
            </div>
          )}
          {status.line && <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">{status.line}</p>}

          <div className="mt-3 grid gap-2">
            <Link
              to={`/play/pet?do=${status.stage === 'egg' ? 'hatch' : careAction}`}
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              {status.frozen && <Snowflake className="w-4 h-4" aria-hidden />}
              {status.stage === 'egg' ? 'Warm the egg' : status.frozen ? `Thaw ${pet.name}` : `Feed ${pet.name}`}
            </Link>
            <Link
              to="/play/pet"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400"
            >
              Visit {pet.name}
            </Link>
            <button onClick={() => setRoam(false)} className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:underline">
              Hide from pages (turn back on in Study Buddy)
            </button>
          </div>
        </div>
      )}

      {!open && bubble && (
        <p
          role="status"
          className={`max-w-[12rem] rounded-2xl rounded-br-sm px-3 py-1.5 text-xs font-semibold shadow-md pet-bubble ${
            status.urgent
              ? 'bg-sky-600 text-white'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
          }`}
        >
          {bubble}
        </p>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`${pet.name}, your Study Buddy${status.line ? `: ${status.line}` : ''}`}
        className="relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 pet-roam"
      >
        <PetAvatar
          species={pet.species}
          stage={status.stage}
          mood={status.mood}
          wearing={pet.wearing}
          frozen={status.frozen}
          size={112}
          tight
          className="w-24 h-24 md:w-28 md:h-28 drop-shadow-lg"
        />
        {status.urgent && (
          <span className="absolute top-1 right-1 w-3 h-3 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" aria-hidden />
        )}
      </button>
    </div>
  );
};

export default PetBuddy;
