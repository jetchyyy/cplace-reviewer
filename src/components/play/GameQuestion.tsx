import React, { useEffect, useMemo, useState } from 'react';
import { ReportQuestion } from '../quiz/ReportQuestion';
import { CheckCircle2, ChevronDown, XCircle } from 'lucide-react';
import type { Question } from '../../types';
import { AnswerOption } from '../quiz/AnswerOption';
import { Card } from '../common/Card';
import { CATEGORY_LABELS } from '../../lib/questionCategory';
import { shuffleArray } from '../../lib/utils';

interface GameQuestionProps {
  question: Question;
  onAnswered(correct: boolean, chosenIdx: number): void;
  /** Collapse the explanation behind a toggle (used inside board games). */
  compact?: boolean;
  /** Option indices (in `question.options` order) removed by hints. */
  removedOptions?: ReadonlySet<number>;
  /** Rendered between the question and the choices (the hint bar). */
  hintSlot?: React.ReactNode;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** One multiple-choice question with shuffled options, instant feedback and the explanation. */
export const GameQuestion: React.FC<GameQuestionProps> = ({
  question,
  onAnswered,
  compact = false,
  removedOptions,
  hintSlot,
}) => {
  const shuffled = useMemo(() => {
    const order = shuffleArray(question.options.map((_, i) => i));
    return {
      order,
      options: order.map((i) => question.options[i]),
      answer: order.indexOf(question.answer),
    };
  }, [question]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [showWhy, setShowWhy] = useState(!compact);

  useEffect(() => {
    setChosen(null);
    setShowWhy(!compact);
  }, [question.id, compact]);

  const answered = chosen !== null;
  const correct = chosen === shuffled.answer;
  const isRemoved = (idx: number) => removedOptions?.has(shuffled.order[idx]) ?? false;

  const choose = (idx: number) => {
    if (answered || isRemoved(idx)) return;
    setChosen(idx);
    onAnswered(idx === shuffled.answer, shuffled.order[idx]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (answered || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const i = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
      if (i >= 0 && i < shuffled.options.length) choose(i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="space-y-4">
      <Card className="p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-1.5 mb-3 text-[11px] font-semibold uppercase tracking-wider">
          <span className={question.category === 'problem'
            ? 'px-2 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400'
            : 'px-2 py-0.5 rounded bg-teal-50 text-teal-600 dark:bg-teal-950/30 dark:text-teal-300'}>
            {CATEGORY_LABELS[question.category ?? 'theory']}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{question.topic}</span>
        </div>
        <p className="font-semibold text-base md:text-lg leading-relaxed whitespace-pre-line text-slate-900 dark:text-slate-50 mb-5">
          {question.question}
        </p>
        {hintSlot && <div className="-mt-1 mb-4">{hintSlot}</div>}
        <div className="grid gap-3">
          {shuffled.options.map((opt, idx) => (
            <AnswerOption
              key={idx}
              letter={LETTERS[idx]}
              text={opt}
              isSelected={chosen === idx}
              isCorrect={answered && idx === shuffled.answer}
              isIncorrect={answered && chosen === idx && !correct}
              showFeedback={answered}
              disabled={answered}
              removed={isRemoved(idx)}
              onClick={() => choose(idx)}
            />
          ))}
        </div>
      </Card>

      {answered && (
        <Card className="p-5" borderType={correct ? 'success' : 'danger'}>
          <p role="status" className={`flex items-center gap-2 font-semibold ${correct ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
            {correct ? <CheckCircle2 className="w-5 h-5" aria-hidden /> : <XCircle className="w-5 h-5" aria-hidden />}
            {correct ? 'Correct!' : `Not quite. The answer is ${LETTERS[shuffled.answer]}: ${shuffled.options[shuffled.answer]}`}
          </p>
          {compact && (
            <button
              onClick={() => setShowWhy((v) => !v)}
              className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400"
              aria-expanded={showWhy}
            >
              {showWhy ? 'Hide explanation' : 'Show explanation'}
              <ChevronDown className={`w-4 h-4 transition-transform ${showWhy ? 'rotate-180' : ''}`} aria-hidden />
            </button>
          )}
          {showWhy && (
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300">{question.explanation}</p>
          )}
          <ReportQuestion questionId={question.id} className="mt-4" />
        </Card>
      )}
    </div>
  );
};
export default GameQuestion;
