import React from 'react';
import { ChevronDown } from 'lucide-react';
import { AFAR_SOLUTIONS } from '../../data/resources/afarSolutions';
import { FAR_SOLUTIONS } from '../../data/resources/farSolutions';
import type { SolutionGroup } from '../../data/resources/types';
import { ItemTitle, Reference } from './Reference';
import { SubTabs } from './SubTabs';

const Guide: React.FC<{ groups: SolutionGroup[] }> = ({ groups }) => (
  <Reference
    groups={groups.map((g) => ({ id: g.id, title: g.topic, items: g.items }))}
    text={(i) => [i.name, ...i.formulas, ...(i.steps ?? []), i.trap]}
    itemKey={(i) => i.id}
    placeholder="Search a problem or formula"
    note="Tap a problem to see the formula, steps and a worked example."
    render={(i) => (
      <details className="group -my-2">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-1 [&::-webkit-details-marker]:hidden">
          <ItemTitle>{i.name}</ItemTitle>
          <ChevronDown aria-hidden className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-3 pt-1 pb-3">
          {i.formulas.map((f) => (
            <p key={f} className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 px-3 py-2 font-semibold text-blue-700 dark:text-blue-300 select-all break-words">{f}</p>
          ))}
          {i.steps && (
            <ol className="list-decimal pl-5 space-y-1.5">
              {i.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
          )}
          {i.trap && <p className="text-slate-700 dark:text-slate-200"><strong>Watch out:</strong> {i.trap}</p>}
          <p className="leading-relaxed"><strong>Example:</strong> {i.example}</p>
        </div>
      </details>
    )}
  />
);

/** FAR and AFAR: how to solve each kind of problem, by topic. */
export const SolutionGuides: React.FC = () => (
  <SubTabs tabs={[{ id: 'far', label: 'FAR', content: <Guide key="far" groups={FAR_SOLUTIONS} /> }, { id: 'afar', label: 'AFAR', content: <Guide key="afar" groups={AFAR_SOLUTIONS} /> }]} />
);
