import React from 'react';
import { cn } from '../../lib/utils';
import { useSession } from '../../lib/auth';

/** Shared bits for the admin pages. */

export const fmt = (n: number | null | undefined) => (n ?? 0).toLocaleString('en-PH');
export const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : '–');
export const date = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : '–';
export const dateTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '–';
export const ago = (iso?: string | null) => {
  if (!iso) return 'Never';
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 2) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 31 ? `${d} d ago` : date(iso);
};

export const STATUS_LABEL: Record<string, string> = {
  student: 'BSA student',
  'first-taker': 'First-time taker',
  retaker: 'Retaker',
  working: 'Working reviewee',
  unanswered: 'Not answered',
};

export const examLabel = (v?: string | null) => {
  if (!v) return '–';
  if (v === 'later') return 'Later';
  if (v === 'unsure') return 'Not sure';
  const [y, m] = v.split('-').map(Number);
  return new Date(y, m - 1).toLocaleString('en-PH', { month: 'short', year: 'numeric' });
};

/** True for admins (can change things); viewers only read. */
export const useCanEdit = () => useSession().session?.role === 'admin';

export const PageTitle: React.FC<{ title: string; sub?: string; actions?: React.ReactNode }> = ({ title, sub, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
    <div>
      <h1 className="font-display font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-50 tracking-tight">{title}</h1>
      {sub && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{sub}</p>}
    </div>
    {actions}
  </div>
);

export const Panel: React.FC<{ title?: string; className?: string; children: React.ReactNode; right?: React.ReactNode }> = ({ title, className, children, right }) => (
  <section className={cn('rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5', className)}>
    {title && (
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="font-display font-semibold text-slate-900 dark:text-slate-50">{title}</h2>
        {right}
      </div>
    )}
    {children}
  </section>
);

export const Stat: React.FC<{ label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: 'default' | 'alert' }> = ({ label, value, hint, tone }) => (
  <div className={cn('rounded-2xl border p-4', tone === 'alert' ? 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800')}>
    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
    <p className="font-display font-bold text-2xl md:text-3xl text-slate-900 dark:text-slate-50 tabular-nums mt-1">{value}</p>
    {hint && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{hint}</p>}
  </div>
);

/** Labelled horizontal bars (breakdowns). */
export const Bars: React.FC<{ data: { label: string; value: number }[]; empty?: string }> = ({ data, empty = 'No data yet.' }) => {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length || data.every((d) => !d.value)) return <p className="text-sm text-slate-400">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.label}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-700 dark:text-slate-200">{d.label}</span>
            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">{fmt(d.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full rounded-full bg-blue-500" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
};

export const Badge: React.FC<{ children: React.ReactNode; tone?: 'default' | 'orange' | 'red' | 'green' | 'navy' }> = ({ children, tone = 'default' }) => (
  <span
    className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap',
      tone === 'default' && 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
      tone === 'orange' && 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
      tone === 'red' && 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300',
      tone === 'green' && 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300',
      tone === 'navy' && 'bg-navy text-warm-white',
    )}
  >
    {children}
  </span>
);

export const Btn: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'secondary' | 'danger' }> = ({ tone = 'secondary', className, ...p }) => (
  <button
    type="button"
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-sm font-semibold transition active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none',
      tone === 'primary' && 'bg-blue-500 hover:bg-blue-400 text-slate-900',
      tone === 'secondary' && 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200',
      tone === 'danger' && 'bg-red-600 hover:bg-red-700 text-white',
      className,
    )}
  />
);

export const Tabs: React.FC<{ value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }> = ({ value, onChange, options }) => (
  <div className="flex gap-1.5 overflow-x-auto scrollbar-hide -mx-1 px-1 mb-4" role="tablist">
    {options.map((o) => (
      <button
        key={o.value}
        role="tab"
        aria-selected={value === o.value}
        onClick={() => onChange(o.value)}
        className={cn(
          'shrink-0 h-9 px-3.5 rounded-xl text-sm font-semibold transition-colors',
          value === o.value ? 'bg-navy text-warm-white dark:bg-blue-500 dark:text-slate-900' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800',
        )}
      >
        {o.label}
      </button>
    ))}
  </div>
);

export const Loading: React.FC = () => (
  <div className="py-20 flex justify-center" role="status" aria-label="Loading">
    <div className="w-8 h-8 rounded-full border-[3px] border-slate-200 dark:border-slate-800 border-t-blue-500 animate-spin" />
  </div>
);

export const ErrorNote: React.FC<{ error: string }> = ({ error }) => (
  <div role="alert" className="rounded-2xl border-2 border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300">
    {error}
  </div>
);
