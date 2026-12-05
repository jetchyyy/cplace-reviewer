import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dices, Globe2, Lock, RefreshCw, Swords, Users } from 'lucide-react';
import { PageWrapper } from '../../../components/layout/PageWrapper';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { GameHeader } from '../../../components/play/GameHeader';
import { PlayFilters } from '../../../components/play/PlayFilters';
import { usePlayFilters } from '../../../hooks/usePlayFilters';
import { QUESTION_TYPE_LABELS } from '../../../lib/questionCategory';
import { createRoom, listPublicRooms, parseRoomCode, roomPool } from '../../../lib/multiplayer';
import {
  DEFAULT_QUESTION_COUNT,
  DEFAULT_QUESTION_SECONDS,
  QUESTION_COUNTS,
  QUESTION_SECONDS,
  ROOM_KIND_LABELS,
  type PublicRoomSummary,
  type RoomKind,
  type RoomSettings,
  type RoomVisibility,
} from '../../../shared/multiplayer';
import { cn } from '../../../lib/utils';

const KINDS: { id: RoomKind; blurb: string; icon: React.ElementType }[] = [
  { id: 'duel', blurb: 'Head-to-head, same questions, fastest right answer wins', icon: Swords },
  { id: 'battle', blurb: 'Up to 30 players. Great for study groups and classes', icon: Users },
  { id: 'snl', blurb: '2–4 players. Answer to climb ladders and dodge snakes', icon: Dices },
];

const REFRESH_MS = 6000;

function Segmented<T extends string | number>({ label, value, options, onChange, format }: { label: string; value: T; options: readonly T[]; onChange(v: T): void; format(v: T): string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            role="radio"
            aria-checked={o === value}
            onClick={() => onChange(o)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors',
              o === value
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400',
            )}
          >
            {format(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** /play/live: create a public or private room, join one by code, or pick an open public room. */
export const LiveHub: React.FC = () => {
  const navigate = useNavigate();
  const { subject, type, topic, setFilters, query, scope } = usePlayFilters();
  const [kind, setKind] = useState<RoomKind>('duel');
  const [visibility, setVisibility] = useState<RoomVisibility>('private');
  const [count, setCount] = useState<number>(DEFAULT_QUESTION_COUNT);
  const [seconds, setSeconds] = useState<number>(DEFAULT_QUESTION_SECONDS);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [rooms, setRooms] = useState<PublicRoomSummary[] | null>(null);
  const [roomsError, setRoomsError] = useState(false);

  const settings: RoomSettings = {
    label: [subject === 'ALL' ? 'All subjects' : subject, type !== 'all' ? QUESTION_TYPE_LABELS[type] : null, topic].filter(Boolean).join(' · '),
    subjects: subject === 'ALL' ? scope : [subject],
    type,
    topic,
    count,
    seconds,
  };
  const poolSize = roomPool(settings).length;

  const refresh = useCallback(async () => {
    try {
      const res = await listPublicRooms();
      setRooms(res.rooms);
      setRoomsError(false);
    } catch {
      setRoomsError(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const t = setInterval(() => document.visibilityState === 'visible' && void refresh(), REFRESH_MS);
    return () => clearInterval(t);
  }, [refresh]);

  const create = async () => {
    setCreating(true);
    setCreateError(null);
    try {
      const { code: newCode } = await createRoom({ kind, visibility, settings });
      navigate(`/play/live/${newCode}`);
    } catch (e) {
      setCreateError((e as Error).message || 'Could not create a room.');
      setCreating(false);
    }
  };

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    const c = parseRoomCode(code);
    if (!c) {
      setCodeError('Enter the 6-character room code.');
      return;
    }
    navigate(`/play/live/${c}`);
  };

  return (
    <PageWrapper>
      <GameHeader title="Play Live" onExit={() => navigate(`/play${query}`)} />
      <p className="-mt-3 mb-6 text-sm text-slate-500 dark:text-slate-400">Review together in real time: duel a friend, run a quiz battle with your class, or race on the board.</p>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <Card className="p-5 space-y-5">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">Create a room</h2>

            <div role="radiogroup" aria-label="Game" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {KINDS.map(({ id, blurb, icon: Icon }) => (
                <button
                  key={id}
                  role="radio"
                  aria-checked={kind === id}
                  onClick={() => setKind(id)}
                  className={cn(
                    'text-left rounded-2xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                    kind === id ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800 hover:border-blue-400',
                  )}
                >
                  <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-2" aria-hidden />
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-50">{ROOM_KIND_LABELS[id]}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{blurb}</p>
                </button>
              ))}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">Questions from</p>
              <PlayFilters subject={subject} type={type} topic={topic} onChange={setFilters} />
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{poolSize.toLocaleString()} questions match.</p>
            </div>

            {kind !== 'snl' && (
              <div className="flex flex-wrap gap-5">
                <Segmented<number> label="Questions" value={count} options={QUESTION_COUNTS} onChange={setCount} format={(n) => String(n)} />
                <Segmented<number> label="Time per question" value={seconds} options={QUESTION_SECONDS} onChange={setSeconds} format={(n) => `${n}s`} />
              </div>
            )}

            <div role="radiogroup" aria-label="Who can join" className="grid grid-cols-2 gap-3">
              {(['private', 'public'] as const).map((v) => (
                <button
                  key={v}
                  role="radio"
                  aria-checked={visibility === v}
                  onClick={() => setVisibility(v)}
                  className={cn(
                    'flex items-start gap-2.5 text-left rounded-xl border p-3 transition-colors',
                    visibility === v ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800 hover:border-blue-400',
                  )}
                >
                  {v === 'private' ? <Lock className="w-4 h-4 mt-0.5 text-slate-600 dark:text-slate-300" aria-hidden /> : <Globe2 className="w-4 h-4 mt-0.5 text-slate-600 dark:text-slate-300" aria-hidden />}
                  <span>
                    <span className="block text-sm font-semibold text-slate-900 dark:text-slate-50">{v === 'private' ? 'Private' : 'Public'}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{v === 'private' ? 'Only people with the code or link' : 'Listed for anyone to join'}</span>
                  </span>
                </button>
              ))}
            </div>

            {createError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{createError}</p>}
            <Button variant="accent" size="lg" fullWidth disabled={creating || poolSize === 0} onClick={create}>
              {creating ? 'Creating…' : `Create ${ROOM_KIND_LABELS[kind]} room`}
            </Button>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 mb-3">Join with a code</h2>
            <form onSubmit={join} className="flex gap-2">
              <label htmlFor="room-code" className="sr-only">Room code</label>
              <input
                id="room-code"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase().slice(0, 64));
                  setCodeError(null);
                }}
                placeholder="ABC234"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="flex-1 min-w-0 h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-lg tracking-[0.2em] uppercase text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button type="submit" variant="primary">Join</Button>
            </form>
            {codeError && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{codeError}</p>}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">Open public rooms</h2>
              <button onClick={() => void refresh()} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Refresh rooms">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            {rooms === null ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">{roomsError ? 'Could not load rooms.' : 'Loading…'}</p>
            ) : rooms.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No open rooms right now. Create a public one and others can join.</p>
            ) : (
              <ul className="space-y-2" aria-live="polite">
                {rooms.map((r) => (
                  <li key={r.code} className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                        {ROOM_KIND_LABELS[r.kind]} · {r.hostName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {r.label} · {r.players}/{r.maxPlayers} players
                      </p>
                    </div>
                    <Button size="sm" variant="accent" onClick={() => navigate(`/play/live/${r.code}`)}>Join</Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
};
export default LiveHub;
