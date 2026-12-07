import React, { useState } from 'react';
import { Card } from '../common/Card';
import { TAX_RATES, TAX_RATES_AS_OF } from '../../data/resources/taxRates';
import { TAX_REMEDY_DATES, TAX_REMEDY_FLOWS } from '../../data/resources/taxRemedies';
import { BIR_FORMS, BIR_FORMS_AS_OF } from '../../data/resources/birForms';
import { FlowCharts } from './FlowChart';
import { Basis, ItemTitle, Reference } from './Reference';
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

const Dates: React.FC = () => (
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
);

const Forms: React.FC = () => (
  <Reference
    groups={BIR_FORMS.map((g) => ({ id: g.id, title: g.title, items: g.forms }))}
    text={(f) => [f.form, f.name, f.who, f.deadline, f.platform, f.where, f.note]}
    itemKey={(f) => f.form + f.name}
    code={(f) => f.form}
    placeholder="Search a form or tax"
    note={BIR_FORMS_AS_OF}
    render={(f) => (
      <>
        <p className="font-display font-bold text-base text-blue-700 dark:text-blue-300">{f.form}</p>
        <ItemTitle>{f.name}</ItemTitle>
        <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[7rem_1fr] [&>dt]:font-semibold [&>dt]:text-slate-900 dark:[&>dt]:text-slate-50 [&>dd]:-mt-1 sm:[&>dd]:mt-0">
          <dt>Deadline</dt><dd className="font-semibold text-blue-700 dark:text-blue-300">{f.deadline}</dd>
          <dt>Who files</dt><dd>{f.who}</dd>
          <dt>Platform</dt><dd>{f.platform}</dd>
          <dt>Submit and pay</dt><dd>{f.where}</dd>
        </dl>
        {f.note && <p className="text-slate-700 dark:text-slate-200">{f.note}</p>}
        <Basis>{f.basis}</Basis>
      </>
    )}
  />
);

export const TaxReference: React.FC = () => (
  <SubTabs tabs={[{ id: 'rates', label: 'Tax rates', content: <Rates /> }, { id: 'remedies', label: 'Remedies flow charts', content: <FlowCharts flows={TAX_REMEDY_FLOWS} /> }, { id: 'dates', label: 'Dates to memorise', content: <Dates /> }, { id: 'forms', label: 'BIR forms', content: <Forms /> }]} />
);
