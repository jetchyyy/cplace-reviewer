import React from 'react';
import { Compass } from 'lucide-react';
import { rankForXp } from '../../game/xp';

export const RankCard: React.FC<{ xp: number }> = ({ xp }) => {
  const { rank, next, progress } = rankForXp(xp);
  return (
    <div className="bg-navy text-warm-white rounded-2xl p-5 flex items-center gap-4 ring-1 ring-slate-800">
      <div className="p-3 rounded-xl bg-white/10 text-blue-400 shrink-0">
        <Compass className="w-7 h-7" aria-hidden />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mist">Your rank</p>
        <p className="font-display font-bold text-xl leading-tight">{rank.name}</p>
        <div
          className="mt-2 h-2 rounded-full bg-white/15 overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          aria-label="Progress to next rank"
        >
          <div className="h-full bg-voyage rounded-full transition-all" style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-mist">
          {xp.toLocaleString()} XP
          {next ? ` · ${(next.minXp - xp).toLocaleString()} XP to ${next.name}` : ' · Top rank reached'}
        </p>
      </div>
    </div>
  );
};
export default RankCard;
