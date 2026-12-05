import React, { useMemo, useState } from 'react';
import { Check, Copy, Crown, Globe2, Lock, Share2, UserX, WifiOff } from 'lucide-react';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import type { RoomConnection } from '../../../hooks/useRoom';
import { pickRoomQuestions, roomLink, roomPool } from '../../../lib/multiplayer';
import { MIN_PLAYERS, ROOM_KIND_LABELS, SNL_MAX_POOL, type RoomView } from '../../../shared/multiplayer';

interface RoomLobbyProps {
  conn: RoomConnection;
  view: RoomView;
  you: string;
}

/** Waiting room shared by every live game: invite code, who's here, and the host's Start button. */
export const RoomLobby: React.FC<RoomLobbyProps> = ({ conn, view, you }) => {
  const [copied, setCopied] = useState(false);
  const isHost = view.hostId === you;
  const here = view.players.filter((p) => p.connected);
  const link = roomLink(view.code);
  const canShare = typeof navigator.share === 'function';
  const { settings } = view;

  const share = async () => {
    const text = `Join my ${ROOM_KIND_LABELS[view.kind]} on CEEPA. Code ${view.code}`;
    try {
      if (canShare) {
        await navigator.share({ title: ROOM_KIND_LABELS[view.kind], text, url: link });
        return;
      }
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // share sheet dismissed
    }
  };

  const start = () => {
    const questions = pickRoomQuestions(settings, view.kind === 'snl' ? SNL_MAX_POOL : settings.count);
    if (questions.length === 0) return;
    conn.send({ t: 'start', questions });
  };

  const poolSize = useMemo(() => roomPool(settings).length, [settings]);
  const canStart = isHost && here.length >= MIN_PLAYERS && poolSize > 0;

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <Card className="p-5 text-center">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {view.visibility === 'public' ? <Globe2 className="w-3.5 h-3.5" aria-hidden /> : <Lock className="w-3.5 h-3.5" aria-hidden />}
          {view.visibility === 'public' ? 'Public room' : 'Private room'} · Room code
        </p>
        <p className="mt-1 font-display font-bold text-4xl tracking-[0.25em] text-slate-900 dark:text-slate-50 tabular-nums" aria-label={`Room code ${view.code.split('').join(' ')}`}>
          {view.code}
        </p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {settings.label}
          {view.kind !== 'snl' && ` · ${settings.count} questions · ${settings.seconds}s each`}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={share}>
            {copied ? <Check className="w-4 h-4 mr-1.5" aria-hidden /> : canShare ? <Share2 className="w-4 h-4 mr-1.5" aria-hidden /> : <Copy className="w-4 h-4 mr-1.5" aria-hidden />}
            {copied ? 'Link copied' : 'Invite friends'}
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-slate-900 dark:text-slate-50">Players</h2>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            {view.players.length}/{view.maxPlayers}
          </span>
        </div>
        <ul className="space-y-2">
          {view.players.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-800/60">
              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 flex items-center justify-center text-sm font-bold" aria-hidden>
                {p.name[0]?.toUpperCase()}
              </span>
              <span className="flex-1 min-w-0 truncate font-semibold text-slate-800 dark:text-slate-100">
                {p.name}
                {p.id === you && <span className="ml-1 text-xs font-normal text-slate-500">(you)</span>}
              </span>
              {p.id === view.hostId && <Crown className="w-4 h-4 text-amber-500" aria-label="Host" />}
              {!p.connected && <WifiOff className="w-4 h-4 text-slate-400" aria-label="Reconnecting" />}
              {isHost && p.id !== you && (
                <button onClick={() => conn.send({ t: 'kick', userId: p.id })} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30" aria-label={`Remove ${p.name}`}>
                  <UserX className="w-4 h-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </Card>

      {isHost ? (
        <div className="text-center space-y-2">
          <Button variant="accent" size="lg" fullWidth disabled={!canStart} onClick={start}>
            Start game
          </Button>
          <p className="text-xs text-slate-500 dark:text-slate-400" role="status">
            {poolSize === 0 ? 'No questions match this room’s subject and topic.' : here.length < MIN_PLAYERS ? 'Waiting for at least one more player…' : 'Everyone ready? Start when you are.'}
          </p>
        </div>
      ) : (
        <p className="text-center text-sm text-slate-500 dark:text-slate-400" role="status">
          Waiting for the host to start…
        </p>
      )}
    </div>
  );
};
export default RoomLobby;
