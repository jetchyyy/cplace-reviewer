import React from 'react';
import { Card } from '../common/Card';

interface ProgressCardProps {
  title: string;
  subtitle?: string;
  value: number;
  total: number;
  colorClass?: string;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  title,
  subtitle,
  value,
  total,
  colorClass = "bg-blue-600",
}) => {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <Card className="p-5">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</h4>
          {subtitle && <p className="text-[10px] text-slate-400 font-semibold">{subtitle}</p>}
        </div>
        <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-display">
          {percent}%
        </span>
      </div>

      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full ${colorClass} rounded-full transition-all duration-500`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
        <span>Completed: {value}</span>
        <span>Target: {total}</span>
      </div>
    </Card>
  );
};
export default ProgressCard;
