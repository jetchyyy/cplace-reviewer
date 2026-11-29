import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { usePlayFilters } from '../../hooks/usePlayFilters';

interface GameHeaderProps {
  title: string;
  onExit(): void;
  right?: React.ReactNode;
}

export const GameHeader: React.FC<GameHeaderProps> = ({ title, onExit, right }) => {
  const { subject, topic } = usePlayFilters();
  return (
  <div className="flex items-center justify-between gap-3 mb-5">
    <div className="flex items-center gap-2 min-w-0">
      <button
        onClick={onExit}
        className="p-2.5 -ml-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="Back to Play"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <div className="min-w-0">
        <h1 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50 truncate">{title}</h1>
        {topic && (
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate" title={topic}>
            {subject} · {topic}
          </p>
        )}
      </div>
    </div>
    {right && <div className="flex items-center gap-2 shrink-0">{right}</div>}
  </div>
  );
};
export default GameHeader;
