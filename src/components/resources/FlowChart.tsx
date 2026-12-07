import React, { useId, useState } from 'react';
import { ArrowDown, CalendarClock, ChevronDown, Flag, GitFork } from 'lucide-react';
import type { Flow, FlowNode } from '../../data/resources/types';
import { cn } from '../../lib/utils';
import { inputClass } from '../auth/styles';
import { Card } from '../common/Card';

const Arrow = () => <ArrowDown aria-hidden className="mx-auto my-0.5 w-5 h-5 text-slate-400 dark:text-slate-500" />;

/** Main steps are numbered, so a branch can say which one it goes to. */
const StepNumber: React.FC<{ n?: number; className: string }> = ({ n, className }) =>
  n ? <span className={cn('flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1 text-xs font-bold tabular-nums -my-0.5', className)}>{n}</span> : null;

/** Title and deadline always show; tap for the explanation and legal basis. */
const Step: React.FC<{ node: Exclude<FlowNode, { kind: 'decision' }>; open: boolean; number?: number }> = ({ node, open, number }) => {
  const isEnd = node.kind === 'end';
  const deadline = node.kind === 'step' ? node.deadline : undefined;
  const basis = node.kind === 'step' ? node.basis : undefined;
  const box = cn(
    'mx-auto max-w-md rounded-xl border',
    isEnd ? 'border-transparent bg-slate-100 dark:bg-slate-800' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900',
  );
  const head = (
    <>
      <StepNumber n={number} className="bg-navy text-warm-white dark:bg-slate-700" />
      {isEnd && <Flag aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-slate-500 dark:text-slate-400" />}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-snug font-semibold text-slate-900 dark:text-slate-50">{node.title}</span>
        {deadline && (
          <span className="mt-1 flex items-start gap-1.5 text-sm leading-snug font-semibold text-blue-700 dark:text-blue-300">
            <CalendarClock aria-hidden className="w-4 h-4 mt-px shrink-0" />
            {deadline}
          </span>
        )}
      </span>
    </>
  );
  if (!node.detail && !basis) return <div className={cn(box, 'flex items-start gap-2 px-3 py-2.5')}>{head}</div>;
  return (
    <details open={open} className={cn(box, 'group')}>
      <summary className="flex min-h-11 cursor-pointer list-none items-start gap-2 rounded-xl px-3 py-2.5 [&::-webkit-details-marker]:hidden">
        {head}
        <ChevronDown aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-slate-500 dark:text-slate-400 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-3 pb-3">
        {node.detail && <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{node.detail}</p>}
        {basis && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{basis}</p>}
      </div>
    </details>
  );
};

/** `next` is where the chart goes after this list, so a branch that doesn't end can say so. */
const Nodes: React.FC<{ nodes: FlowNode[]; open: boolean; nested?: boolean; next?: string }> = ({ nodes, open, nested, next }) => (
  <ol>
    {nodes.map((n, i) => {
      const following = nodes[i + 1];
      const after = following ? (nested ? (following.kind === 'decision' ? following.question : following.title) : `step ${i + 2}`) : next;
      const number = nested ? undefined : i + 1;
      return (
        <li key={i}>
          {i > 0 && <Arrow />}
          {n.kind === 'decision' ? (
            <>
              <p className="mx-auto max-w-md flex items-start gap-2 rounded-xl bg-navy text-warm-white dark:bg-warm-white dark:text-navy px-3 py-2.5 text-[15px] leading-snug font-semibold">
                <StepNumber n={number} className="bg-warm-white text-navy dark:bg-navy dark:text-warm-white" />
                {nested && <GitFork aria-hidden className="w-4 h-4 mt-0.5 shrink-0 text-blue-400 dark:text-blue-600" />}
                {n.question}
              </p>
              {/* A line down the left ties each answer to its question. Wide screens put the first split side by side. */}
              <ul className={cn('ml-3', !nested && 'lg:ml-0 lg:mt-4 lg:grid lg:gap-4', !nested && (n.branches.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'))}>
                {n.branches.map((b) => (
                  <li
                    key={b.label}
                    className={cn(
                      'min-w-0 border-l-2 border-blue-400 pl-3 pt-4 last:pb-1',
                      !nested && 'lg:rounded-2xl lg:border lg:border-dashed lg:border-slate-300 lg:dark:border-slate-700 lg:p-3',
                    )}
                  >
                    <p className="mb-2 flex items-center text-sm font-bold text-blue-700 dark:text-blue-300">
                      <span aria-hidden className={cn('-ml-3 w-3 h-0.5 shrink-0 bg-blue-400', !nested && 'lg:hidden')} />
                      <span className="rounded-lg bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1">{b.label}</span>
                    </p>
                    <Nodes nodes={b.nodes} open={open} nested next={after} />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <Step node={n} open={open} number={number} />
              {nested && n.kind === 'step' && !following && next && (
                <p className="mx-auto max-w-md mt-1.5 flex items-start gap-1.5 px-3 text-sm leading-snug text-slate-600 dark:text-slate-300">
                  <ArrowDown aria-hidden className="w-4 h-4 mt-px shrink-0" />
                  <span>Continue to {next}</span>
                </p>
              )}
            </>
          )}
        </li>
      );
    })}
  </ol>
);

const isWide = () => window.matchMedia('(min-width: 1024px)').matches;

/** One flow chart at a time, built from text. Phones start with short steps; wide screens start with the details open. */
export const FlowCharts: React.FC<{ flows: Flow[] }> = ({ flows }) => {
  const id = useId();
  const [flowId, setFlowId] = useState(flows[0].id);
  // A new object on every press, so steps opened or closed by hand follow the button too.
  const [details, setDetails] = useState(() => ({ open: isWide(), press: 0 }));
  const flow = flows.find((f) => f.id === flowId) ?? flows[0];

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={id} className="block mb-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">Choose a flow chart</label>
        <select id={id} value={flow.id} onChange={(e) => setFlowId(e.target.value)} className={inputClass}>
          {flows.map((f) => (
            <option key={f.id} value={f.id}>{f.title}</option>
          ))}
        </select>
      </div>
      <Card className="p-3 sm:p-6">
        <section aria-labelledby={`flow-${flow.id}`}>
          <h3 id={`flow-${flow.id}`} className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">{flow.title}</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{flow.intro}</p>
          <div className="mt-2 mb-3 flex flex-wrap items-center justify-between gap-x-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">Tap a step to read more.</p>
            <button
              type="button"
              onClick={() => setDetails((d) => ({ open: !d.open, press: d.press + 1 }))}
              className="min-h-11 text-sm font-semibold text-blue-700 dark:text-blue-300 underline underline-offset-4"
            >
              {details.open ? 'Hide all details' : 'Show all details'}
            </button>
          </div>
          <Nodes key={`${flow.id}-${details.press}`} nodes={flow.nodes} open={details.open} />
        </section>
      </Card>
    </div>
  );
};
