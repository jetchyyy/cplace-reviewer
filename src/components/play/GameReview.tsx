import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ListChecks, XCircle } from 'lucide-react';
import { filterReview, reviewCounts, type ReviewFilter, type ReviewItem } from '../../game/review';

interface GameReviewProps {
  items: ReviewItem[];
  /** Wording for the button, e.g. "Review your answers". */
  title?: string;
}

const FILTERS: { id: ReviewFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'wrong', label: 'What went wrong' },
  { id: 'right', label: 'What went right' },
];

/**
 * Optional post-game review: collapsed by default, so players who just want to
 * keep playing can skip it. Shows each item with the player's answer, the
 * correct answer and the explanation, filterable by right/wrong.
 */
export const GameReview: React.FC<GameReviewProps> = ({ items, title = 'Review your answers' }) => {
  const counts = reviewCounts(items);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<ReviewFilter>(counts.wrong > 0 ? 'wrong' : 'all');
  if (counts.total === 0) return null;
  const shown = filterReview(items, filter);

  return (
    <div className="w-full text-left">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <span className="flex items-center gap-2">
          <ListChecks className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden />
          {title}
          <span className="font-normal text-slate-500 dark:text-slate-400">
            ({counts.right} right, {counts.wrong} to review)
          </span>
        </span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          <div role="radiogroup" aria-label="Show" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const n = f.id === 'all' ? counts.total : f.id === 'wrong' ? counts.wrong : counts.right;
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFilter(f.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    active
                      ? 'bg-slate-900 text-slate-50 dark:bg-blue-500 dark:text-slate-900'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {f.label} ({n})
                </button>
              );
            })}
          </div>

          {shown.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 px-1">
              {filter === 'wrong' ? 'Nothing went wrong this round. Nice work!' : 'Nothing to show here.'}
            </p>
          ) : (
            <ol className="space-y-2">
              {shown.map((item) => (
                <li
                  key={item.id}
                  className={`rounded-xl border p-4 ${
                    item.correct
                      ? 'border-green-600/30 bg-green-50/60 dark:bg-green-950/20'
                      : 'border-red-500/30 bg-red-50/60 dark:bg-red-950/20'
                  }`}
                >
                  <p className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${item.correct ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                    {item.correct ? <CheckCircle2 className="w-4 h-4" aria-hidden /> : <XCircle className="w-4 h-4" aria-hidden />}
                    {item.correct ? 'Right' : 'Wrong'}
                    {item.tag && <span className="font-medium normal-case tracking-normal text-slate-500 dark:text-slate-400">· {item.tag}</span>}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-50 whitespace-pre-line">{item.prompt}</p>
                  {(item.yourAnswer || item.correctAnswer) && (
                    <dl className="mt-2 grid gap-1 text-sm">
                      {item.yourAnswer && (
                        <div className="flex gap-2">
                          <dt className="text-slate-500 dark:text-slate-400 shrink-0">Your answer:</dt>
                          <dd className={item.correct ? 'text-slate-800 dark:text-slate-100' : 'text-red-700 dark:text-red-300'}>{item.yourAnswer}</dd>
                        </div>
                      )}
                      {!item.correct && item.correctAnswer && (
                        <div className="flex gap-2">
                          <dt className="text-slate-500 dark:text-slate-400 shrink-0">Correct:</dt>
                          <dd className="text-green-800 dark:text-green-300 font-medium">{item.correctAnswer}</dd>
                        </div>
                      )}
                    </dl>
                  )}
                  {item.explanation && (
                    <details className="mt-2 group">
                      <summary className="cursor-pointer text-xs font-semibold text-blue-600 dark:text-blue-400">Why?</summary>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">{item.explanation}</p>
                    </details>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
};
export default GameReview;
