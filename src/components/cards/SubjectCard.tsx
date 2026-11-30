import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { iconByName } from '../../lib/icons';
import { Subject } from '../../types';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

interface SubjectCardProps {
  subject: Subject;
  progressPercent?: number;
  averageScore?: number;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  progressPercent = 0,
  averageScore = 0,
}) => {
  const navigate = useNavigate();

  // Dynamically resolve icon from Lucide React
  const IconComponent = iconByName(subject.iconName, BookOpen);

  // Visual highlights for different subjects
  const subjectThemes: Record<string, { border: string; text: string; bg: string }> = {
    FAR: { border: "border-t-4 border-t-blue-600", text: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/20" },
    AFAR: { border: "border-t-4 border-t-purple-600", text: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950/20" },
    AUD: { border: "border-t-4 border-t-emerald-600", text: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-950/20" },
    TAX: { border: "border-t-4 border-t-amber-600", text: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/20" },
    RFBT: { border: "border-t-4 border-t-rose-600", text: "text-rose-600", bg: "bg-rose-50 dark:bg-rose-950/20" },
    MAS: { border: "border-t-4 border-t-teal-600", text: "text-teal-600", bg: "bg-teal-50 dark:bg-teal-950/20" }
  };

  const theme = subjectThemes[subject.code] || { border: "border-t-4 border-t-blue-600", text: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/20" };

  return (
    <Card className={`flex flex-col h-full overflow-hidden ${theme.border}`}>
      <div className="p-5 flex-1 flex flex-col">
        {/* Icon & Title */}
        <div className="flex items-start justify-between mb-4">
          <div className={`p-2.5 rounded-xl ${theme.bg} ${theme.text}`}>
            <IconComponent className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
            {subject.difficulty}
          </span>
        </div>

        <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-1 leading-snug">
          {subject.name}
        </h3>
        <p className="text-xs font-bold text-slate-400 mb-4">{subject.code} &bull; {subject.studyTime} Est.</p>
        
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-5 flex-1">
          {subject.description}
        </p>

        {/* Progress indicators */}
        <div className="space-y-3 mb-5 pt-4 border-t border-slate-50 dark:border-slate-800/50">
          <div>
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span className="text-slate-400">STUDY PROGRESS</span>
              <span className="text-slate-600 dark:text-slate-300">{progressPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-slate-400">Average Score</span>
            <span className="text-slate-700 dark:text-slate-200 font-bold">
              {averageScore > 0 ? `${averageScore.toFixed(0)}%` : 'No attempts'}
            </span>
          </div>
        </div>

        {/* Action Link */}
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          onClick={() => navigate(`/subjects?code=${subject.id}`)}
        >
          View Course & Syllabus
        </Button>
      </div>
    </Card>
  );
};
export default SubjectCard;
