import React from 'react';
import * as Icons from 'lucide-react';
import { Card } from '../common/Card';
import { cn } from '../../lib/utils';

interface StatisticsCardProps {
  title: string;
  value: string | number;
  iconName: string;
  iconColorClass?: string;
  bgColorClass?: string;
  className?: string;
}

export const StatisticsCard: React.FC<StatisticsCardProps> = ({
  title,
  value,
  iconName,
  iconColorClass = "text-blue-600",
  bgColorClass = "bg-blue-50 dark:bg-blue-950/20",
  className,
}) => {
  const IconComponent = (Icons as any)[iconName] || Icons.HelpCircle;

  return (
    <Card className={cn("p-5 flex items-center gap-4", className)}>
      <div className={cn("p-3 rounded-xl", bgColorClass, iconColorClass)}>
        <IconComponent className="w-6 h-6" />
      </div>
      <div>
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</h4>
        <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100 font-display leading-tight mt-0.5">
          {value}
        </p>
      </div>
    </Card>
  );
};
export default StatisticsCard;
