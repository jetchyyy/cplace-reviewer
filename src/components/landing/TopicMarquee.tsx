import React from 'react';
import { SITE_SUBJECTS } from '../../data/siteStats';

/** "Cash, Receivables & Financial Assets (PAS 7, PFRS 9)" -> "Cash, Receivables & Financial Assets" */
const short = (t: string) => t.replace(/\s*\(.*?\)/g, '').trim();
// Interleave subjects (FAR 1, AFAR 1, AUD 1, ... FAR 2, ...) so neighbours differ.
const mixed = SITE_SUBJECTS.flatMap((s) => s.coverage.map((t, n) => ({ code: s.code, t: short(t), n })))
  .sort((a, b) => a.n - b.n);
/** Duration for a calm reading pace: about 45px/s at ~11px per character, plus the dot gaps. */
const readSeconds = (row: { code: string; t: string }[]) =>
  Math.round(row.reduce((n, x) => n + (x.code.length + x.t.length + 6) * 11, 0) / 45);
const ROWS = [mixed.filter((_, i) => i % 2 === 0), mixed.filter((_, i) => i % 2 === 1)];

/**
 * Continuous marquee of the real syllabus topics. The list is rendered twice and the
 * track slides by exactly one copy, so the loop is seamless. Pauses on hover / touch.
 */
export const TopicMarquee: React.FC = () => (
  <div className="marquee space-y-4" aria-label="Syllabus topics">
    {ROWS.map((row, r) => (
      <div key={r} className="overflow-hidden">
        <div
          className="marquee-track flex w-max"
          style={{ animationDuration: `${readSeconds(row)}s`, animationDirection: r ? 'reverse' : 'normal' }}
        >
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center">
              {row.map((item, i) => (
                <li key={i} className="flex items-center whitespace-nowrap text-lg md:text-xl font-medium text-slate-700 dark:text-slate-200">
                  <span className="font-display font-bold text-blue-600 dark:text-blue-400 mr-2">{item.code}</span>
                  {item.t}
                  <span aria-hidden className="mx-6 md:mx-8 w-1.5 h-1.5 rounded-full bg-blue-500" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default TopicMarquee;
