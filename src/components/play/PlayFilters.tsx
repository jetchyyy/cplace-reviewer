import React from 'react';
import { SUBJECT_CODES } from '../../types';
import { QUESTION_TYPE_LABELS, type QuestionTypeFilter } from '../../lib/questionCategory';
import type { PlaySubject } from '../../hooks/usePlayFilters';

interface PlayFiltersProps {
  subject: PlaySubject;
  type: QuestionTypeFilter;
  onChange(next: { subject?: PlaySubject; type?: QuestionTypeFilter }): void;
}

const chip = (active: boolean) =>
  `min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
    active
      ? 'bg-slate-900 text-slate-50 dark:bg-blue-500 dark:text-slate-900'
      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
  }`;

export const PlayFilters: React.FC<PlayFiltersProps> = ({ subject, type, onChange }) => (
  <div className="space-y-3">
    <div role="radiogroup" aria-label="Subject" className="flex flex-wrap gap-2">
      {(['ALL', ...SUBJECT_CODES] as PlaySubject[]).map((s) => (
        <button key={s} role="radio" aria-checked={subject === s} className={chip(subject === s)} onClick={() => onChange({ subject: s })}>
          {s === 'ALL' ? 'All subjects' : s}
        </button>
      ))}
    </div>
    <div role="radiogroup" aria-label="Question type" className="flex flex-wrap gap-2">
      {(['all', 'theory', 'problem'] as QuestionTypeFilter[]).map((t) => (
        <button key={t} role="radio" aria-checked={type === t} className={chip(type === t)} onClick={() => onChange({ type: t })}>
          {t === 'all' ? 'Theory + Problems' : QUESTION_TYPE_LABELS[t]}
        </button>
      ))}
    </div>
  </div>
);
export default PlayFilters;
