import React from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface AnswerOptionProps {
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
  isSelected: boolean;
  isCorrect?: boolean; // defined after answer verification
  isIncorrect?: boolean; // defined after answer verification
  showFeedback: boolean;
  onClick: () => void;
  disabled?: boolean;
  /** Taken out by a hint: shown struck through and not selectable. */
  removed?: boolean;
}

export const AnswerOption: React.FC<AnswerOptionProps> = ({
  letter,
  text,
  isSelected,
  isCorrect,
  isIncorrect,
  showFeedback,
  onClick,
  disabled = false,
  removed = false,
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || removed}
      aria-label={removed ? `${letter}: removed by hint` : undefined}
      className={cn(
        removed && "opacity-40 line-through pointer-events-none",
        "w-full text-left flex items-start gap-4 p-4 rounded-xl border font-sans text-sm font-medium transition-all duration-200 select-none",
        
        // Default Hover State
        !disabled && "hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer hover:border-slate-300 dark:hover:border-slate-600",
        
        // Selected (Not yet checked)
        isSelected && !showFeedback && "border-blue-600 bg-blue-50/30 dark:border-blue-500 dark:bg-blue-950/20 text-blue-800 dark:text-blue-300",
        
        // Default Style
        !isSelected && !showFeedback && "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200",
        
        // Correct Feedback style
        showFeedback && isCorrect && "border-green-500 bg-green-50/20 dark:border-green-600 dark:bg-green-950/10 text-green-800 dark:text-green-300",
        
        // Incorrect Feedback style
        showFeedback && isIncorrect && "border-red-500 bg-red-50/20 dark:border-red-600 dark:bg-red-950/10 text-red-800 dark:text-red-300",
        
        // Feedback style for other non-selected, non-correct items
        showFeedback && !isCorrect && !isIncorrect && "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500 opacity-60"
      )}
    >
      {/* Option Badge */}
      <span
        className={cn(
          "flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold shrink-0 border transition-colors",
          
          // Default styling
          !isSelected && !showFeedback && "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400",
          
          // Selected
          isSelected && !showFeedback && "bg-blue-600 border-blue-600 text-white",
          
          // Correct
          showFeedback && isCorrect && "bg-green-600 border-green-600 text-white",
          
          // Incorrect
          showFeedback && isIncorrect && "bg-red-600 border-red-600 text-white"
        )}
      >
        {showFeedback && isCorrect ? (
          <Check className="w-4 h-4" />
        ) : showFeedback && isIncorrect ? (
          <X className="w-4 h-4" />
        ) : (
          letter
        )}
      </span>

      {/* Option Text */}
      <span className="pt-0.5 leading-relaxed">{text}</span>
    </button>
  );
};
export default AnswerOption;
