import React from 'react';
import { Card } from '../common/Card';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, children }) => {
  return (
    <Card className="p-5 flex flex-col h-full min-h-[300px]">
      <div className="mb-4">
        <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wider">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
      <div className="flex-1 w-full min-h-[220px]">
        {children}
      </div>
    </Card>
  );
};
export default ChartCard;
