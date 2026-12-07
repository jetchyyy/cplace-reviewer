import React from 'react';
import { CalendarClock, Flag, GitFork } from 'lucide-react';
import type { Flow, FlowNode } from '../../data/resources/types';
import { cn } from '../../lib/utils';

const Connector = () => <div aria-hidden className="mx-auto h-5 w-0.5 bg-slate-300 dark:bg-slate-700" />;

const Nodes: React.FC<{ nodes: FlowNode[]; nested?: boolean }> = ({ nodes, nested }) => (
  <ol>
    {nodes.map((n, i) => (
      <li key={i}>
        {i > 0 && <Connector />}
        {n.kind === 'decision' ? (
          <div>
            <p className="mx-auto max-w-md flex items-start justify-center gap-2 rounded-2xl bg-navy text-warm-white px-4 py-3 text-sm font-semibold">
              <GitFork aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-blue-400" />
              {n.question}
            </p>
            <Connector />
            {/* Side by side on wide screens; stacked on phones and inside another branch, so text never gets squeezed. */}
            <div className={cn('grid gap-4', !nested && (n.branches.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'))}>
              {n.branches.map((b) => (
                <div key={b.label} className="min-w-0 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-3">
                  <p className="text-center text-sm font-bold text-blue-600 dark:text-blue-400 mb-3">{b.label}</p>
                  <Nodes nodes={b.nodes} nested />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={cn(
              'mx-auto max-w-md rounded-2xl border px-4 py-3',
              n.kind === 'end'
                ? 'border-transparent bg-slate-100 dark:bg-slate-800'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900',
            )}
          >
            <p className="flex items-start gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
              {n.kind === 'end' && <Flag aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-slate-500" />}
              {n.title}
            </p>
            {n.detail && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{n.detail}</p>}
            {n.kind === 'step' && n.deadline && (
              <p className="mt-2 inline-flex items-start gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 px-2 py-1 text-sm font-semibold text-blue-700 dark:text-blue-300">
                <CalendarClock aria-hidden className="w-4 h-4 mt-0.5 shrink-0" />
                {n.deadline}
              </p>
            )}
            {n.kind === 'step' && n.basis && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{n.basis}</p>}
          </div>
        )}
      </li>
    ))}
  </ol>
);

/** A top-to-bottom flow chart built from text, so it stays readable on phones and to screen readers. */
export const FlowChart: React.FC<{ flow: Flow }> = ({ flow }) => (
  <section aria-labelledby={`flow-${flow.id}`}>
    <h3 id={`flow-${flow.id}`} className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">{flow.title}</h3>
    <p className="mt-1 mb-5 text-sm text-slate-600 dark:text-slate-300">{flow.intro}</p>
    <Nodes nodes={flow.nodes} />
  </section>
);
