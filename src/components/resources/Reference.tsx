import React, { useState } from 'react';
import { Card } from '../common/Card';
import { TopicPicker } from './TopicPicker';
import { matchesQuery } from './matchesQuery';

interface ReferenceProps<T> {
  groups: { id: string; title: string; items: T[] }[];
  /** Everything in the item a search should look through. */
  text: (item: T) => (string | undefined)[];
  itemKey: (item: T) => string;
  render: (item: T) => React.ReactNode;
  /** A short code like a form number: typing one shows only the items whose code starts with it. */
  code?: (item: T) => string;
  placeholder: string;
  note?: string;
}

/** A searchable list of cards, one per topic. */
export function Reference<T>({ groups, text, itemKey, render, code, placeholder, note }: ReferenceProps<T>) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('all');
  const all = groups.filter((g) => g.items.length);
  const q = query.trim().toLowerCase();
  const hasCode = (i: T) => Boolean(code?.(i).toLowerCase().startsWith(q));
  const byCode = q.length >= 3 && all.some((g) => (topic === 'all' || g.id === topic) && g.items.some(hasCode));
  const shown = all
    .filter((g) => topic === 'all' || g.id === topic)
    .map((g) => ({ ...g, items: g.items.filter((i) => (byCode ? hasCode(i) : matchesQuery(query, g.title, ...text(i)))) }))
    .filter((g) => g.items.length);

  return (
    <div className="space-y-5">
      <TopicPicker topics={all.map((g) => ({ id: g.id, label: g.title }))} topic={topic} onTopic={setTopic} query={query} onQuery={setQuery} placeholder={placeholder} />
      {note && <p className="text-sm text-slate-500 dark:text-slate-400">{note}</p>}
      {!shown.length && <p className="py-8 text-center text-sm text-slate-500">Nothing matches that. Try another word.</p>}
      {shown.map((g) => (
        <Card key={g.id} className="p-4 sm:p-5">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">{g.title}</h3>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {g.items.map((i) => (
              <li key={itemKey(i)} className="py-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">{render(i)}</li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

export const ItemTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[15px] leading-snug font-semibold text-slate-900 dark:text-slate-50">{children}</p>
);

export const Basis: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs text-slate-500 dark:text-slate-400">{children}</p>;
