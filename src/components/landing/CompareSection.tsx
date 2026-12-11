import React from 'react';
import { Check, Minus } from 'lucide-react';
import type { Plan } from '../../shared/billing';
import { cn } from '../../lib/utils';
import { fmt } from './tokens';
import { Reveal } from './motion';

/**
 * CEEPA next to the long-running CPALE review schools.
 *
 * Every school fact here comes from that school's own website (checked December 2026).
 * Anything we could not confirm says "Ask the school" instead of a guess. Re-check
 * before changing a figure: fees change every review season.
 */
type Cell = string | boolean;

interface Column {
  name: string;
  since: string;
  us?: boolean;
}

const COLUMNS: Column[] = [
  { name: 'CEEPA', since: 'Study app', us: true },
  { name: 'CPAR', since: 'Since 1976' },
  { name: 'ReSA', since: 'Since 2000' },
  { name: 'CRC-ACE', since: 'Since 2006' },
  { name: 'PRTC', since: 'Online classes' },
];

function rows(proFrom: number | null, questions: number): { label: string; cells: Cell[] }[] {
  return [
    {
      label: 'Price per review season',
      cells: [
        proFrom ? `Free to start, Pro from ₱${fmt(proFrom)}` : 'Free to start, no card',
        '₱10,000 first-timers, ₱8,000 retakers',
        'Ask the school',
        'Ask the school',
        '₱9,200, all subjects online',
      ],
    },
    {
      label: 'How you study',
      cells: [
        'Practice questions, flashcards, games and mock exams',
        'Live classes and one-on-one consultations',
        'Review school classes',
        '10 months: 5 online, then 5 on-site',
        'Online classes with notes, videos and quizzers',
      ],
    },
    {
      label: 'When you study',
      cells: ['Any time, even 5 minutes', 'Weekday or weekend batches', 'Per review season', 'Per batch', 'Per review season'],
    },
    { label: 'Live lecturers', cells: [false, true, true, true, true] },
    {
      label: 'Practice questions',
      cells: [
        `${fmt(Math.floor(questions / 100) * 100)}+ on your phone, each explained`,
        'Ask the school',
        'Ask the school',
        'Online quizzes in the first 5 months',
        'Quizzers included',
      ],
    },
  ];
}

export const CompareSection: React.FC<{ plans: Plan[] | null; questions: number }> = ({ plans, questions }) => {
  const paid = (plans ?? []).map((p) => p.pricePhp ?? 0).filter((n) => n > 0);
  const proFrom = paid.length ? Math.min(...paid) : null;
  const data = rows(proFrom, questions);

  return (
    <>
      <Reveal from={{ y: 24 }}>
        <p className="max-w-2xl -mt-3 mb-8 text-slate-600 dark:text-slate-300">
          A review school gives you lectures. CEEPA gives you the daily practice between them. Most reviewees do best with both.
        </p>
      </Reveal>

      {/* Phones: one card per row, CEEPA first. */}
      <div className="md:hidden space-y-4">
        {data.map((r, i) => (
          <Reveal key={r.label} delay={Math.min(i, 4) * 0.05} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5">
            <h3 className="font-display font-semibold text-slate-900 dark:text-slate-50 mb-3">{r.label}</h3>
            <dl className="space-y-2 text-sm">
              {COLUMNS.map((c, j) => (
                <div key={c.name} className={cn('flex justify-between gap-4', c.us && 'rounded-lg -mx-2 px-2 py-1.5 bg-blue-50 dark:bg-blue-950/40')}>
                  <dt className={cn('shrink-0 font-medium', c.us ? 'text-blue-700 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400')}>{c.name}</dt>
                  <dd className="text-right text-slate-700 dark:text-slate-200">
                    <CellValue value={r.cells[j]} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ))}
      </div>

      {/* Tablets and up: the full table. */}
      <Reveal from={{ y: 32 }} className="hidden md:block rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 overflow-hidden">
        <table className="w-full text-sm table-fixed">
          <caption className="sr-only">CEEPA compared with CPALE review schools</caption>
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <th scope="col" className="w-[19%] p-4" />
              {COLUMNS.map((c) => (
                <th key={c.name} scope="col" className={cn('p-4 text-left align-bottom', c.us && 'bg-blue-50 dark:bg-blue-950/40')}>
                  <span className={cn('block font-display font-bold text-base', c.us ? 'text-blue-700 dark:text-blue-300' : 'text-slate-900 dark:text-slate-50')}>{c.name}</span>
                  <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">{c.since}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.label} className="border-b last:border-0 border-slate-100 dark:border-slate-800">
                <th scope="row" className="p-4 text-left font-semibold text-slate-900 dark:text-slate-50 align-top">{r.label}</th>
                {r.cells.map((v, j) => (
                  <td key={j} className={cn('p-4 align-top text-slate-700 dark:text-slate-200', COLUMNS[j].us && 'bg-blue-50 dark:bg-blue-950/40 font-medium')}>
                    <CellValue value={v} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 max-w-3xl">
        School details are from each school's own website as of December 2026. Fees change every review season, so check with the school before you enrol.
        CPAR, ReSA, CRC-ACE and PRTC are names of their owners. CEEPA is not affiliated with or endorsed by any of them.
      </p>
    </>
  );
};

const CellValue: React.FC<{ value: Cell }> = ({ value }) => {
  if (value === true) return <Check className="inline w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-label="Yes" />;
  if (value === false) return <Minus className="inline w-5 h-5 text-slate-400" aria-label="No" />;
  if (value === 'Ask the school') return <span className="text-slate-400 dark:text-slate-500">{value}</span>;
  return <>{value}</>;
};
