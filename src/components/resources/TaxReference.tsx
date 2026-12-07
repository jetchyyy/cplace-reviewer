import React, { useState } from 'react';
import { Card } from '../common/Card';
import { TAX_RATES, TAX_RATES_AS_OF } from '../../data/resources/taxRates';
import { TAX_REMEDY_DATES, TAX_REMEDY_FLOWS } from '../../data/resources/taxRemedies';
import { FlowChart } from './FlowChart';
import { SubTabs } from './SubTabs';
import { TopicPicker } from './TopicPicker';
import { matchesQuery } from './matchesQuery';

const Rates: React.FC = () => {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('all');
  const groups = TAX_RATES.filter((g) => topic === 'all' || g.id === topic)
    .map((g) => ({
      ...g,
      sections: g.sections
        .map((s) => ({ ...s, items: s.items.filter((i) => matchesQuery(query, g.title, s.heading, i.name, i.rate, i.base, i.note, i.law)) }))
        .filter((s) => s.items.length),
    }))
    .filter((g) => g.sections.length);

  return (
    <div className="space-y-5">
      <TopicPicker topics={TAX_RATES.map((g) => ({ id: g.id, label: g.title }))} topic={topic} onTopic={setTopic} query={query} onQuery={setQuery} placeholder="Search a tax or rate" />
      <p className="text-xs text-slate-500 dark:text-slate-400">{TAX_RATES_AS_OF}</p>
      {!groups.length && <p className="py-8 text-center text-sm text-slate-500">No tax matches that. Try another word.</p>}
      {groups.map((g) => (
        <Card key={g.id} className="p-5">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">{g.title}</h3>
          {g.sections.map((s, i) => (
            <div key={s.heading ?? i} className="mt-4">
              {s.heading && <h4 className="text-sm font-bold text-blue-600 dark:text-blue-400">{s.heading}</h4>}
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {s.items.map((item) => (
                  <li key={item.name + item.rate} className="py-3 grid gap-x-5 gap-y-1 sm:grid-cols-[1fr_10rem]">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{item.name}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{item.base}</p>
                      {item.note && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{item.note}</p>}
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.law}</p>
                    </div>
                    <p className="order-first sm:order-none sm:text-right font-display font-bold text-base text-blue-600 dark:text-blue-400 tabular-nums">{item.rate}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Card>
      ))}
    </div>
  );
};

const Remedies: React.FC = () => (
  <div className="space-y-6">
    <Card className="p-5">
      <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">Dates to memorise</h3>
      <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
        {TAX_REMEDY_DATES.map((d) => (
          <li key={d.what} className="py-3 grid gap-x-5 gap-y-1 sm:grid-cols-[1fr_10rem]">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{d.what}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{d.countedFrom}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{d.basis}</p>
            </div>
            <p className="order-first sm:order-none sm:text-right font-display font-bold text-base text-blue-600 dark:text-blue-400">{d.deadline}</p>
          </li>
        ))}
      </ul>
    </Card>
    {TAX_REMEDY_FLOWS.map((f) => (
      <Card key={f.id} className="p-4 sm:p-6"><FlowChart flow={f} /></Card>
    ))}
  </div>
);

export const TaxReference: React.FC = () => (
  <SubTabs tabs={[{ id: 'rates', label: 'Tax rates', content: <Rates /> }, { id: 'remedies', label: 'Tax remedies flow chart', content: <Remedies /> }]} />
);
