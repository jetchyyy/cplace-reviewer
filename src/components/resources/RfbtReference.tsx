import React from 'react';
import { RFBT_LATIN } from '../../data/resources/rfbtLatin';
import { RFBT_PERIODS } from '../../data/resources/rfbtPeriods';
import { RFBT_RULES } from '../../data/resources/rfbtRules';
import { Basis, ItemTitle, Reference } from './Reference';
import { SubTabs } from './SubTabs';

const Rules = () => (
  <Reference
    groups={RFBT_RULES.map((g) => ({ id: g.id, title: g.topic, items: g.rules }))}
    text={(r) => [r.rule, ...r.exceptions, r.basis]}
    itemKey={(r) => r.rule}
    placeholder="Search a rule or exception"
    render={(r) => (
      <>
        <p className="text-xs font-bold text-blue-700 dark:text-blue-300">General rule</p>
        <ItemTitle>{r.rule}</ItemTitle>
        <p className="pt-1 text-xs font-bold text-blue-700 dark:text-blue-300">{r.exceptions.length === 1 ? 'Exception' : 'Exceptions'}</p>
        <ul className="list-disc pl-5 space-y-1">
          {r.exceptions.map((e) => <li key={e}>{e}</li>)}
        </ul>
        <Basis>{r.basis}</Basis>
      </>
    )}
  />
);

const RequisiteList = () => (
  <Reference
    groups={RFBT_RULES.map((g) => ({ id: g.id, title: g.topic, items: g.requisites }))}
    text={(r) => [r.what, ...r.items, r.note, r.basis]}
    itemKey={(r) => r.what}
    placeholder="Search requisites"
    render={(r) => (
      <>
        <ItemTitle>{r.what}</ItemTitle>
        <ol className="list-decimal pl-5 space-y-1">
          {r.items.map((i) => <li key={i}>{i}</li>)}
        </ol>
        {r.note && <p className="text-slate-700 dark:text-slate-200">{r.note}</p>}
        <Basis>{r.basis}</Basis>
      </>
    )}
  />
);

const Periods = () => (
  <Reference
    groups={RFBT_PERIODS.map((g) => ({ id: g.id, title: g.topic, items: g.periods }))}
    text={(p) => [p.what, p.deadline, p.countedFrom, p.basis]}
    itemKey={(p) => p.what}
    placeholder="Search a deadline or period"
    render={(p) => (
      <>
        <p className="font-display font-bold text-base text-blue-700 dark:text-blue-300">{p.deadline}</p>
        <ItemTitle>{p.what}</ItemTitle>
        <p>{p.countedFrom}</p>
        <Basis>{p.basis}</Basis>
      </>
    )}
  />
);

const Latin = () => (
  <Reference
    groups={RFBT_LATIN.map((g) => ({ id: g.id, title: g.title, items: g.terms }))}
    text={(t) => [t.term, t.meaning, t.use]}
    itemKey={(t) => t.term}
    placeholder="Search a Latin term"
    render={(t) => (
      <>
        <p lang="la" className="text-[15px] font-semibold italic text-slate-900 dark:text-slate-50">{t.term}</p>
        <p className="font-semibold text-blue-700 dark:text-blue-300">{t.meaning}</p>
        <p>{t.use}</p>
      </>
    )}
  />
);

/** RFBT by topic: rules with exceptions, requisites, periods and Latin terms. */
export const RfbtReference: React.FC = () => (
  <SubTabs
    tabs={[
      { id: 'rules', label: 'Rules and exceptions', content: <Rules key="rules" /> },
      { id: 'requisites', label: 'Requisites', content: <RequisiteList key="requisites" /> },
      { id: 'periods', label: 'Days to remember', content: <Periods key="periods" /> },
      { id: 'latin', label: 'Latin terms', content: <Latin key="latin" /> },
    ]}
  />
);
