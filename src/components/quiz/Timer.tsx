import React from 'react';
import { Clock } from 'lucide-react';
import { formatTime } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface TimerProps {
  time: number; // in seconds
  isCountdown?: boolean;
  totalTime?: number; // in seconds, needed for warnings in countdown mode
}

export const Timer: React.FC<TimerProps> = ({
  time,
  isCountdown = false,
  totalTime = 0,
}) => {
  const isWarning = isCountdown && totalTime > 0 && time < totalTime * 0.15; // less than 15% time left

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold select-none transition-all duration-200",
        isWarning
          ? "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 animate-pulse"
          : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300"
      )}
    >
      <Clock className={cn("w-4 h-4", isWarning ? "text-red-500" : "text-slate-400 dark:text-slate-500")} />
      <span>{formatTime(time)}</span>
    </div>
  );
};
export default Timer;
