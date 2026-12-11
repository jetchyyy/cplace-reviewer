import React from 'react';
import { Check, Minus } from 'lucide-react';
import type { Plan } from '../../shared/billing';
import { cn } from '../../lib/utils';
import { fmt } from './tokens';
import { Reveal } from './motion';

/**
 * CEEPA next to other CPALE reviewer apps.
 *
 * Every competitor fact comes from that app's own website or App Store page (checked
 * December 2026). Anything not stated there shows "Not listed" rather than a guess.
 * Re-check before changing a figure: prices and counts change often.
 */
type Cell = string | boolean;

interface Column {
  name: string;
  since: string;
  us?: boolean;
}

const COLUMNS: Column[] = [
  { name: 'CEEPA', since: 'Web app, any phone', us: true },
  { name: 'OneTake PH', since: 'iOS and Android' },
  { name: 'LisensyaLab', since: 'iOS and Android' },
  { name: 'CPALE Reviewer 2026', since: 'iPhone and iPad' },
];

function rows(proFrom: number | null, questions: number, flashcards: number, games: number): { label: string; cells: Cell[] }[] {
  return [
    {
      label: 'Price',
      cells: [
        proFrom ? `Free plan, Pro from ₱${fmt(proFrom)}` : 'Free plan, Pro optional',
        'Free plan (1 test a day), Premium ₱950 to ₱1,950',
        '7-day trial, then ₱500 a month or ₱5,000 a year',
        'Free app, Premium ₱349 a month or ₱2,990 a year',
      ],
    },
    {
      label: 'Questions',
      cells: [`${fmt(roundDown(questions))}+ CPALE`, '10,000+', '80,000+ across CPALE, bar, LET and nursing', '3,000+ in Premium'],
    },
    { label: 'Free plan', cells: [true, true, false, true] },
    { label: 'Every answer explained', cells: [true, true, true, true] },
    { label: 'Timed mock exams', cells: [true, true, 'Not listed', true] },
    { label: 'Flashcards', cells: [`${fmt(roundDown(flashcards))}+`, 'Not listed', 'Not listed', 'Not listed'] },
    { label: 'Study games', cells: [`${games} games`, 'Not listed', 'Not listed', 'Not listed'] },
    { label: 'Rankings', cells: [true, 'Premium only', true, 'Not listed'] },
    { label: 'Works in a browser, no install', cells: [true, 'Not listed', 'Not listed', false] },
  ];
}

const roundDown = (n: number) => Math.floor(n / 100) * 100;

export const CompareSection: React.FC<{ plans: Plan[] | null; questions: number; flashcards: number; games: number }> = ({
  plans,
  questions,
  flashcards,
  games,
}) => {
  const paid = (plans ?? []).map((p) => p.pricePhp ?? 0).filter((n) => n > 0);
  const proFrom = paid.length ? Math.min(...paid) : null;
  const data = rows(proFrom, questions, flashcards, games);

  return (
    <>
      <Reveal from={{ y: 24 }}>
        <p className="max-w-2xl -mt-3 mb-8 text-slate-600 dark:text-slate-300">
          Plenty of apps give you questions. CEEPA adds flashcards and games, runs in any browser, and lets you start free.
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
          <caption className="sr-only">CEEPA compared with other CPALE reviewer apps</caption>
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <th scope="col" className="w-[20%] p-4" />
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
        Details are from each app's own website or App Store page as of December 2026, and may have changed since. "Not listed" means the
        app's page doesn't say. OneTake, LisensyaLab and CPALE Reviewer 2026 belong to their owners. CEEPA is not affiliated with or endorsed by any of them.
      </p>
    </>
  );
};

const CellValue: React.FC<{ value: Cell }> = ({ value }) => {
  if (value === true) return <Check className="inline w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-label="Yes" />;
  if (value === false) return <Minus className="inline w-5 h-5 text-slate-400" aria-label="No" />;
  if (value === 'Not listed') return <span className="text-slate-400 dark:text-slate-500">{value}</span>;
  return <>{value}</>;
};
