import React, { useState } from 'react';
import { cn } from '../../lib/utils';

/** Two or three views inside one Resources tab. */
export const SubTabs: React.FC<{ tabs: { id: string; label: string; content: React.ReactNode }[] }> = ({ tabs }) => {
  const [active, setActive] = useState(tabs[0].id);
  return (
    <div className="max-w-4xl mx-auto text-left">
      <div role="group" aria-label="View" className="flex flex-wrap gap-2 mb-5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={active === t.id}
            onClick={() => setActive(t.id)}
            className={cn(
              'px-4 py-2 rounded-xl border text-sm font-semibold transition-colors',
              active === t.id
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.find((t) => t.id === active)?.content}
    </div>
  );
};
