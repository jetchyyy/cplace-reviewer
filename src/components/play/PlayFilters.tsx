import React from 'react';
import { QUESTION_TYPE_LABELS, type QuestionTypeFilter } from '../../lib/questionCategory';
import type { PlaySubject } from '../../hooks/usePlayFilters';
import { topicsFor } from '../../lib/topics';
import { getPool } from '../../data/questionBank';
import { useTrack } from '../../lib/tracks';

interface PlayFiltersProps {
  subject: PlaySubject;
  type: QuestionTypeFilter;
  topic: string | null;
  onChange(next: { subject?: PlaySubject; type?: QuestionTypeFilter; topic?: string | null }): void;
}

const chip = (active: boolean) =>
  `min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
    active
      ? 'bg-slate-900 text-slate-50 dark:bg-blue-500 dark:text-slate-900'
      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
  }`;

export const PlayFilters: React.FC<PlayFiltersProps> = ({ subject, type, topic, onChange }) => {
  const { subjects } = useTrack();
  return (
  <div className="space-y-3">
    {/* A one-subject track (a certification) has nothing to choose between */}
    {subjects.length > 1 && (
    <div role="radiogroup" aria-label="Subject" className="flex flex-wrap gap-2">
      {(['ALL', ...subjects] as PlaySubject[]).map((s) => (
        <button key={s} role="radio" aria-checked={subject === s} className={chip(subject === s)} onClick={() => onChange({ subject: s })}>
          {s === 'ALL' ? 'All subjects' : s}
        </button>
      ))}
    </div>
    )}
    <div role="radiogroup" aria-label="Question type" className="flex flex-wrap gap-2">
      {(['all', 'theory', 'problem'] as QuestionTypeFilter[]).map((t) => (
        <button key={t} role="radio" aria-checked={type === t} className={chip(type === t)} onClick={() => onChange({ type: t })}>
          {t === 'all' ? 'Theory + Problems' : QUESTION_TYPE_LABELS[t]}
        </button>
      ))}
    </div>
    {subject !== 'ALL' && (
      <label className="block">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1">Topic</span>
        <select
          value={topic ?? ''}
          onChange={(e) => onChange({ topic: e.target.value || null })}
          className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Whole subject ({getPool(subject, type).length} questions)</option>
          {topicsFor(subject).map((t) => (
            <option key={t} value={t}>
              {t} ({getPool(subject, type, t).length})
            </option>
          ))}
        </select>
      </label>
    )}
  </div>
  );
};
export default PlayFilters;
