import React from 'react';
import { Award, AlertCircle, RefreshCw, Home, ArrowRight } from 'lucide-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { formatTime } from '../../lib/utils';

interface ScoreModalProps {
  score: number;
  total: number;
  timeSpent: number;
  isMock?: boolean;
  onRetry: () => void;
  onHome: () => void;
  onReviewMistakes?: () => void;
  /** Passing percentage (CPALE: 75, with a 65-74 conditional band). */
  passing?: number;
  /** Exam name in the mock result heading. */
  examLabel?: string;
}

export const ScoreModal: React.FC<ScoreModalProps> = ({
  score,
  total,
  timeSpent,
  isMock = false,
  onRetry,
  onHome,
  onReviewMistakes,
  passing = 75,
  examLabel = 'CPALE',
}) => {
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  const isPassed = percent >= passing;
  // Only the CPALE has a conditional band (65-74%, passing some subjects).
  const isConditional = examLabel === 'CPALE' && percent >= 65 && percent < passing;

  return (
    <Card className="max-w-md w-full mx-auto p-6 md:p-8 text-center border-t-8 border-t-blue-600 shadow-xl">
      {/* Icon & Title */}
      <div className="flex justify-center mb-6">
        <div className={`p-4 rounded-full ${
          isPassed 
            ? 'bg-green-50 text-green-600 dark:bg-green-950/20' 
            : isConditional 
              ? 'bg-amber-50 text-amber-500 dark:bg-amber-950/20' 
              : 'bg-red-50 text-red-500 dark:bg-red-950/20'
        }`}>
          {isPassed ? (
            <Award className="w-12 h-12" />
          ) : (
            <AlertCircle className="w-12 h-12" />
          )}
        </div>
      </div>

      <h2 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100 mb-1 leading-snug">
        {isPassed ? 'Exam Passed!' : isConditional ? 'Conditional Grade' : 'Keep Studying!'}
      </h2>
      <p className="text-xs text-slate-400 font-semibold mb-6">
        {isMock ? `${examLabel.toUpperCase()} SIMULATED MOCK RESULT` : 'QUIZ SCORE REPORT'}
      </p>

      {/* Circle Score Graphic */}
      <div className="relative flex items-center justify-center w-36 h-36 mx-auto rounded-full bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 mb-6">
        <div>
          <span className="block text-4xl font-extrabold text-slate-800 dark:text-slate-100 font-display">
            {percent}%
          </span>
          <span className="text-xs text-slate-400 font-bold uppercase mt-0.5">
            {score} / {total} Correct
          </span>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 mb-8 pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <div className="text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Time Taken</p>
          <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mt-0.5">
            {formatTime(timeSpent)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Average Speed</p>
          <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mt-0.5">
            {total > 0 ? `${Math.round(timeSpent / total)}s / q` : '0s'}
          </p>
        </div>
      </div>

      {/* Feedback Copy */}
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-8 px-2">
        {isPassed
          ? `Excellent work! You reached the ${passing}% passing mark. Keep this level up.`
          : isConditional
            ? `You scored in the conditional bracket (65%-${passing - 1}%). With more focus on weak areas, you'll cross the ${passing}% passing line.`
            : "Do not get discouraged. Review your incorrect answers using the mistakes review panel to master these concepts."}
      </p>

      {/* Buttons */}
      <div className="flex flex-col gap-2.5">
        {onReviewMistakes && score < total && (
          <Button variant="accent" onClick={onReviewMistakes} fullWidth>
            <ArrowRight className="w-4 h-4 mr-2" />
            Review Incorrect Answers
          </Button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={onRetry}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Retake
          </Button>
          <Button variant="primary" onClick={onHome}>
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>
    </Card>
  );
};
export default ScoreModal;
