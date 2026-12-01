import React from 'react';
import { Sparkles } from 'lucide-react';
import { useFreeLimits } from '../../lib/plan';
import { cn } from '../../lib/utils';

interface FreeQuestionsHintProps {
  className?: string;
}

/**
 * Small reminder shown where study sessions start once a Free user has 10 or fewer
 * questions left today. Renders nothing for Pro users or when > 10 remain.
 */
export const FreeQuestionsHint: React.FC<FreeQuestionsHintProps> = ({ className }) => {
  const { showLowQuestionsHint, remainingQuestions } = useFreeLimits();
  if (!showLowQuestionsHint) return null;

  return (
    <p
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/60 px-3 py-1 rounded-full',
        className,
      )}
    >
      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden />
      <span>
        {remainingQuestions === 0
          ? '0 free questions left today (resets at midnight)'
          : `${remainingQuestions} free ${remainingQuestions === 1 ? 'question' : 'questions'} left today`}
      </span>
    </p>
  );
};

export default FreeQuestionsHint;
