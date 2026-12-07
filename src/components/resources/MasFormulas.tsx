import React, { useState } from 'react';
import { Card } from '../common/Card';
import { MAS_FORMULAS } from '../../data/resources/masFormulas';
import { TopicPicker } from './TopicPicker';
import { matchesQuery } from './matchesQuery';

/** MAS formulas by topic: the formula, what it means and how it drives a decision. */
export const MasFormulas: React.FC = () => {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('all');
  const groups = MAS_FORMULAS.filter((g) => topic === 'all' || g.id === topic)
    .map((g) => ({ ...g, formulas: g.formulas.filter((f) => matchesQuery(query, g.topic, f.name, f.formula, f.meaning, f.decision)) }))
    .filter((g) => g.formulas.length);

  return (
    <div className="max-w-4xl mx-auto text-left space-y-5">
      <TopicPicker topics={MAS_FORMULAS.map((g) => ({ id: g.id, label: g.topic }))} topic={topic} onTopic={setTopic} query={query} onQuery={setQuery} placeholder="Search a formula" />
      {!groups.length && <p className="py-8 text-center text-sm text-slate-500">No formula matches that. Try another word.</p>}
      {groups.map((g) => (
        <Card key={g.id} className="p-5">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">{g.topic}</h3>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {g.formulas.map((f) => (
              <li key={f.id} className="py-4 space-y-2">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{f.name}</p>
                <p className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300 select-all break-words">{f.formula}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{f.meaning}</p>
                <p className="text-sm text-slate-700 dark:text-slate-200"><strong>Decision:</strong> {f.decision}</p>
                {f.example && <p className="text-sm text-slate-500 dark:text-slate-400"><strong>Example:</strong> {f.example}</p>}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
};
