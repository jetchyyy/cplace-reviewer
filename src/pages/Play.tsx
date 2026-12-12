import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, ChevronRight, Dices, Egg, NotebookPen, ScanSearch, SpellCheck, Swords, Layers, PenLine, Puzzle, Radio, Timer, Trophy, X, Zap } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Ody } from '../components/common/Ody';
import { RankCard } from '../components/play/RankCard';
import { MissionList } from '../components/play/MissionList';
import { BadgeShelf } from '../components/play/BadgeShelf';
import { PlayFilters } from '../components/play/PlayFilters';
import { FreeQuestionsHint } from '../components/plan/FreeQuestionsHint';
import { useGameProgress } from '../hooks/useGameProgress';
import { useCoins } from '../hooks/useCoins';
import { usePlayFilters } from '../hooks/usePlayFilters';
import { RANKS, rankForXp } from '../game/xp';

const RANK_SEEN_KEY = 'cpa-rank-seen';

const GAMES = [
  { path: 'daily', name: 'Daily Challenge', blurb: 'Same 5 questions for everyone today', icon: CalendarCheck },
  { path: 'boss', name: 'Boss Battle', blurb: 'Answer right to defeat the subject boss', icon: Swords },
  { path: 'run', name: 'Quick Run', blurb: '5-10 questions, build combos', icon: Zap },
  { path: 'swipe', name: 'Swipe Cards', blurb: 'Got it or not yet', icon: Layers },
  { path: 'match', name: 'Match', blurb: 'Pair terms with meanings', icon: Puzzle },
  { path: 'lightning', name: 'Lightning', blurb: '60 seconds of true or false', icon: Timer },
  { path: 'crossword', name: 'Crossword', blurb: 'CPA terms, laws and rates', icon: PenLine },
  { path: 'snakes-ladders', name: 'Snakes & Ladders', blurb: 'vs Ody or friends', icon: Dices },
  { path: 'pet', name: 'Study Buddy', blurb: 'Raise a pet by answering questions', icon: Egg },
  { path: 'journal', name: 'Journal Entries', blurb: 'Build the debit and credit entry', icon: NotebookPen },
  { path: 'term-guess', name: 'Term Guess', blurb: 'Guess the term letter by letter', icon: SpellCheck },
  { path: 'spot-the-error', name: 'Spot the Error', blurb: 'Find the wrong line in a statement', icon: ScanSearch },
];

function readSeen(): string | null {
  try {
    return localStorage.getItem(RANK_SEEN_KEY);
  } catch {
    return null;
  }
}
function writeSeen(id: string) {
  try {
    localStorage.setItem(RANK_SEEN_KEY, id);
  } catch {
    // ignore
  }
}

export const Play: React.FC = () => {
  const { progress } = useGameProgress();
  const { coins } = useCoins();
  const { subject, type, topic, setFilters, query } = usePlayFilters();
  const current = rankForXp(progress.xp).rank;
  const [promoted, setPromoted] = useState(false);

  useEffect(() => {
    const seen = readSeen();
    const seenIdx = RANKS.findIndex((r) => r.id === seen);
    const curIdx = RANKS.findIndex((r) => r.id === current.id);
    if (seen === null) writeSeen(current.id);
    else if (curIdx > seenIdx) setPromoted(true);
  }, [current.id]);

  const dismiss = () => {
    writeSeen(current.id);
    setPromoted(false);
  };

  return (
    <PageWrapper>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-50">Play &amp; Review</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Earn XP, clear missions and climb from Reviewee to Board-Ready CPA.</p>
        </div>
        <Link
          to="/leaderboard"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-400 transition-colors"
        >
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>Leaderboard</span>
        </Link>
      </div>

      {promoted && (
        <div role="status" className="mb-6 flex items-center gap-4 rounded-2xl border border-blue-500/30 bg-blue-50 dark:bg-slate-900 p-4">
          <Ody expression="celebrate" size={88} />
          <div className="flex-1">
            <p className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">You're now a {current.name}!</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Keep playing to reach the next rank.</p>
          </div>
          <button onClick={dismiss} aria-label="Dismiss" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 flex items-center gap-4">
          <div className="flex-1">
            <RankCard xp={progress.xp} coins={coins} />
          </div>
          {!promoted && <Ody expression="happy" size={104} className="hidden sm:inline-flex shrink-0" />}
        </div>
        <MissionList missions={progress.missions} />
      </div>

      <Link
        to={`/play/live${query}`}
        className="mb-8 flex items-center gap-4 rounded-2xl border border-blue-500/40 bg-gradient-to-r from-blue-50 to-white dark:from-blue-950/40 dark:to-slate-900 p-4 md:p-5 hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
      >
        <span className="relative inline-flex p-3 rounded-xl bg-blue-500 text-slate-900">
          <Radio className="w-5 h-5" aria-hidden />
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900 motion-safe:animate-pulse" aria-hidden />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block font-display font-bold text-base md:text-lg text-slate-900 dark:text-slate-50">Play Live with friends</span>
          <span className="block text-xs md:text-sm text-slate-600 dark:text-slate-300">1v1 battles, quiz battles for your study group and online Snakes &amp; Ladders. Public or private rooms.</span>
        </span>
        <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" aria-hidden />
      </Link>

      <section aria-labelledby="games-title" className="mb-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="games-title" className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">Choose a game</h2>
            <FreeQuestionsHint />
          </div>
          <PlayFilters subject={subject} type={type} topic={topic} onChange={setFilters} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {GAMES.map(({ path, name, blurb, icon: Icon }) => (
            <Link
              key={path}
              to={`/play/${path}${query}`}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5 hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <span className="inline-flex p-2.5 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 mb-3">
                <Icon className="w-5 h-5" aria-hidden />
              </span>
              <p className="font-display font-bold text-sm md:text-base text-slate-900 dark:text-slate-50">{name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <BadgeShelf earned={progress.badges} />
    </PageWrapper>
  );
};
export default Play;
