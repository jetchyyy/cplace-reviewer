import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Crown, Dices, Egg, Medal, PenLine, Puzzle, Swords, Timer, Trophy, Zap } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { rankForXp } from '../game/xp';
import { SPECIES, stageFor, type PetSpecies } from '../game/pet';
import { PetAvatar } from '../components/play/PetAvatar';
import { TRACKS, trackOf, useTrack, type TrackId } from '../lib/tracks';
import {
  fetchLeaderboard,
  formatLeaderboardScore,
  LEADERBOARD_BOARDS,
  type LeaderboardBoard,
  type LeaderboardEntry,
  type LeaderboardPet,
} from '../lib/leaderboard';

const BOARD_ICONS: Record<LeaderboardBoard, React.ComponentType<{ className?: string }>> = {
  overall: Trophy,
  lightning: Timer,
  match: Puzzle,
  run: Zap,
  crossword: PenLine,
  snl: Dices,
  daily: CalendarCheck,
  boss: Swords,
  pet: Egg,
};

const isSpecies = (s: string): s is PetSpecies => SPECIES.some((x) => x.id === s);

/** A player's pet, small in the row and full size when visited. */
function PetVisit({ pet, open, size }: { pet: LeaderboardPet; open: boolean; size: number }) {
  if (!isSpecies(pet.species)) return null;
  const { stage, name } = stageFor(pet.growth);
  return (
    <div className={open ? 'flex flex-col items-center text-center' : ''}>
      <PetAvatar species={pet.species} stage={stage} mood="happy" wearing={pet.wearing} size={size} tight={!open} />
      {open && (
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {pet.name || 'Buddy'} · {name}
        </p>
      )}
    </div>
  );
}

function RankMedal({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
        <Crown className="w-4 h-4" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400">
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center text-xs font-extrabold text-slate-400 dark:text-slate-500">
      #{rank}
    </span>
  );
}

export const Leaderboard: React.FC = () => {
  const userTrack = useTrack();
  const [params] = useSearchParams();
  const [board, setBoard] = useState<LeaderboardBoard>(() => {
    const b = params.get('board');
    return LEADERBOARD_BOARDS.find((x) => x.id === b)?.id ?? 'overall';
  });
  const [visiting, setVisiting] = useState<string | null>(null);
  const [trackFilter, setTrackFilter] = useState<TrackId | 'all'>(userTrack.id);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [me, setMe] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchLeaderboard(board, trackFilter)
      .then((res) => {
        if (!active) return;
        setEntries(res.entries);
        setMe(res.me);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Could not load leaderboard.');
        setEntries([]);
        setMe(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [board, trackFilter]);

  const activeBoard = LEADERBOARD_BOARDS.find((b) => b.id === board) ?? LEADERBOARD_BOARDS[0];

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
            <Trophy className="w-4 h-4" />
            <span>Rankings</span>
          </div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-50">
            Leaderboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {activeBoard.description}
          </p>
        </div>

        {/* Track Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTrackFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              trackFilter === 'all'
                ? 'bg-navy text-white dark:bg-blue-600'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            All Tracks
          </button>
          {TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTrackFilter(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                trackFilter === t.id
                  ? 'bg-navy text-white dark:bg-blue-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {t.short}
            </button>
          ))}
        </div>
      </div>

      {/* Board Tabs (Overall + Per-Game) */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {LEADERBOARD_BOARDS.map((b) => {
          const Icon = BOARD_ICONS[b.id];
          const selected = b.id === board;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setBoard(b.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap border transition-colors ${
                selected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{b.label}</span>
            </button>
          );
        })}
      </div>

      {/* Your Standing Banner */}
      {!loading && !error && (
        <Card className="p-4 md:p-5 mb-6 bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/70 dark:border-blue-900/40">
          {me ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <RankMedal rank={me.rank} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Your Standing
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Rank #{me.rank} &middot; {me.name}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {activeBoard.metricLabel}
                </p>
                <p className="text-lg font-display font-extrabold text-blue-600 dark:text-blue-400">
                  {formatLeaderboardScore(board, me.score)}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Not ranked on {activeBoard.label} yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Play a round in {activeBoard.label} to post your first score.
                </p>
              </div>
              <Link to="/play">
                <Button variant="primary" size="sm">
                  Go to Play &amp; Review
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          )}
        </Card>
      )}

      {/* Rankings Table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <span>Player</span>
          <span>{activeBoard.metricLabel}</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm font-semibold text-slate-400 animate-pulse">
            Loading rankings...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{error}</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="p-10 text-center">
            <Trophy className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              No scores on this board yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
              Be the first to claim #1 on {activeBoard.label}.
            </p>
            <Link to="/play">
              <Button variant="accent" size="sm">
                Play Now
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {entries.map((entry) => {
              const rankTitle = rankForXp(entry.xp).rank.name;
              const entryTrack = trackOf(entry.track);
              return (
                <li key={entry.userId} className={entry.isMe ? 'bg-blue-50/60 dark:bg-blue-950/25' : ''}>
                <div
                  className={`px-5 py-3.5 flex items-center justify-between gap-4 ${entry.pet ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40' : ''}`}
                  {...(entry.pet
                    ? {
                        role: 'button',
                        tabIndex: 0,
                        'aria-expanded': visiting === entry.userId,
                        'aria-label': `Visit ${entry.name}'s Study Buddy`,
                        onClick: () => setVisiting((v) => (v === entry.userId ? null : entry.userId)),
                        onKeyDown: (e: React.KeyboardEvent) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setVisiting((v) => (v === entry.userId ? null : entry.userId));
                          }
                        },
                      }
                    : {})}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <RankMedal rank={entry.rank} />
                    {entry.pet && <PetVisit pet={entry.pet} open={false} size={44} />}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                          {entry.name}
                        </span>
                        {entry.isMe && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                            You
                          </span>
                        )}
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {entryTrack.short}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {rankTitle}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-display font-extrabold text-sm md:text-base text-slate-900 dark:text-slate-50">
                      {formatLeaderboardScore(board, entry.score)}
                    </span>
                  </div>
                </div>
                {entry.pet && visiting === entry.userId && (
                  <div className="px-5 pb-5">
                    <PetVisit pet={entry.pet} open size={160} />
                  </div>
                )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </PageWrapper>
  );
};

export default Leaderboard;
