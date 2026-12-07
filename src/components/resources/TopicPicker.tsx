import React, { useId } from 'react';
import { Search } from 'lucide-react';
import { inputClass } from '../auth/styles';

interface TopicPickerProps {
  topics: { id: string; label: string }[];
  topic: string;
  onTopic: (id: string) => void;
  query: string;
  onQuery: (q: string) => void;
  placeholder: string;
}

/** Pick one topic, or search across all of them. */
export const TopicPicker: React.FC<TopicPickerProps> = ({ topics, topic, onTopic, query, onQuery, placeholder }) => {
  const id = useId();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="relative">
        <Search aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`${inputClass} pl-10`} />
      </div>
      <div>
        <label htmlFor={id} className="sr-only">Topic</label>
        <select id={id} value={topic} onChange={(e) => onTopic(e.target.value)} className={inputClass}>
          <option value="all">All topics</option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

/** True when every typed word appears somewhere in the text. */
export const matchesQuery = (query: string, ...text: (string | undefined)[]) => {
  const hay = text.join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
};
