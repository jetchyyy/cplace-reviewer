import React from 'react';
import { CheckCircle2, Target } from 'lucide-react';
import type { Mission } from '../../game/missions';
import { Card } from '../common/Card';

export const MissionList: React.FC<{ missions: Mission[] }> = ({ missions }) => (
  <Card className="p-5">
    <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-3">
      <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden />
      Today's missions
    </h3>
    <ul className="space-y-3">
      {missions.map((m) => (
        <li key={m.id} className="space-y-1.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className={`flex items-center gap-2 ${m.done ? 'text-slate-500 dark:text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
              {m.done && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" aria-label="Done" />}
              {m.label}
            </span>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">+{m.reward} XP</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(m.progress / m.target) * 100}%` }} />
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{m.progress}/{m.target}</span>
          </div>
        </li>
      ))}
    </ul>
  </Card>
);
export default MissionList;
