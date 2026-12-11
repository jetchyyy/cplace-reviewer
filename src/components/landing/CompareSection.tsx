import React from 'react';
import { Check, Minus } from 'lucide-react';
import type { Plan } from '../../shared/billing';
import { cn } from '../../lib/utils';
import { FREE_LIMITS } from '../../lib/plan';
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

interface Prices {
  monthly: number | null;
  season: number | null;
  student: number | null;
}

/**
 * Only rows CEEPA wins outright. Competitor 6-month costs are their monthly price x 6
 * (OneTake doesn't state a period, so its lowest listed price is used, which is still
 * above our Season Pass).
 */
function rows(p: Prices, flashcards: number, games: number, freeDaily: number): { label: string; cells: Cell[] }[] {
  const peso = (n: number | null) => (n ? `₱${fmt(n)}` : 'See pricing');
  return [
    {
      label: 'Pro for a month',
      cells: [peso(p.monthly), 'Premium from ₱950', '₱500', '₱349'],
    },
    {
      label: 'A 6-month review season',
      cells: [`${peso(p.season)}, one payment`, 'Premium from ₱950', '₱3,000 monthly, or ₱5,000 a year', '₱2,094 monthly, or ₱2,990 a year'],
    },
    {
      label: 'Student price',
      cells: [p.student ? `${peso(p.student)} a month with a school email` : true, 'Not listed', 'Not listed', 'Not listed'],
    },
    {
      label: 'Free plan',
      cells: [`${freeDaily} questions a day, every subject and game`, '1 practice test a day', '7-day trial only', 'Premium needed for 3,000+ questions'],
    },
    { label: 'Flashcards', cells: [`${fmt(roundDown(flashcards))}+`, 'Not listed', 'Not listed', 'Not listed'] },
    { label: 'Study games', cells: [`${games} games`, 'Not listed', 'Not listed', 'Not listed'] },
    { label: 'Rankings on the free plan', cells: [true, 'Premium only', 'No free plan', 'Not listed'] },
    { label: 'Works in a browser, no install', cells: [true, 'Not listed', 'Not listed', 'App only'] },
  ];
}

const roundDown = (n: number) => Math.floor(n / 100) * 100;

export const CompareSection: React.FC<{ plans: Plan[] | null; flashcards: number; games: number }> = ({ plans, flashcards, games }) => {
  // Live prices from the plans API; until they load (or if it fails) show today's prices.
  // The intro line claims the Season Pass beats every app here: keep it under ₱950.
  const price = (id: string, fallback: number) => plans?.find((p) => p.id === id)?.pricePhp ?? fallback;
  const data = rows({ monthly: price('monthly', 199), season: price('season', 699), student: price('student', 99) }, flashcards, games, FREE_LIMITS.dailyQuestions);

  return (
    <>
      <Reveal from={{ y: 24 }}>
        <p className="max-w-2xl -mt-3 mb-8 text-slate-600 dark:text-slate-300">
          Six months of CEEPA Pro costs less than any other app here, and the free plan doesn't expire. You also get flashcards and games.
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
