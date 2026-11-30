import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

/*
 * Loading screens, per the Odyssey Brand Bible v1.0.
 * Styles live in index.html (.odc-load, .odc-steps) so the instant pre-JS screen
 * and these components are one design with no jump between them.
 */

/** "Linked steps" (Brand Bible p.17): three rounded shapes sharing one wall, last step orange. */
export const LinkedSteps: React.FC<{ height?: number; onNavy?: boolean; className?: string }> = ({ height = 32, onNavy, className }) => (
  <svg className={cn('odc-steps', onNavy && 'on-navy', className)} style={{ height }} viewBox="-2 -2 77.6 40" aria-hidden="true">
    <rect className="fill s1" x="2" y="2" width="23.2" height="32" rx="10.8" />
    <rect className="fill s2" x="25.2" y="2" width="23.2" height="32" rx="10.8" />
    <rect className="fill s3" x="48.4" y="2" width="23.2" height="32" rx="10.8" />
    <rect className="wall" x="0" y="0" width="27.2" height="36" rx="12.8" />
    <rect className="wall" x="23.2" y="0" width="27.2" height="36" rx="12.8" />
    <rect className="wall" x="46.4" y="0" width="27.2" height="36" rx="12.8" />
  </svg>
);

/** Where the instant (pre-JS) screen in index.html left the bar, so it never jumps back. */
const bootProgress = (): number => {
  try {
    const f = (window as unknown as { __ceepaProgress?: () => number }).__ceepaProgress;
    return typeof f === 'function' ? f() : 0;
  } catch {
    return 0;
  }
};

/**
 * Eases toward `target` (0-1) and never moves backwards. Targets come from real
 * milestones (see App.tsx); the easing only smooths the gaps between them.
 */
/** Furthest the bar has been shown, shared by every loader so a hand-off never goes backwards. */
let shown = 0;

function useProgress(target: number) {
  const [value, setValue] = useState(() => (shown = Math.max(shown, bootProgress())));
  useEffect(() => {
    const t = window.setInterval(() => {
      setValue((v) => {
        const next = v >= target - 0.001 ? v : Math.min(target, v + Math.max(0.004, (target - v) * 0.12));
        shown = Math.max(shown, next);
        return next;
      });
    }, 120);
    return () => clearInterval(t);
  }, [target]);
  return value;
}

/** After `after` ms on the same screen, add an honest "still working" line. */
function useSlowNotice(after = 9000) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), after);
    return () => clearTimeout(t);
  }, [after]);
  return slow;
}

/**
 * Full-screen loader: stacked logo (min 56 px tall per the bible; shown at 72 px),
 * a clear progress bar with percentage, and one status line. Continues seamlessly
 * from the instant screen in index.html.
 */
export const FullScreenLoader: React.FC<{ target: number; text: string }> = ({ target, text }) => {
  const value = useProgress(target);
  const slow = useSlowNotice();
  const pct = Math.round(value * 100);
  return (
    <div className="odc-load">
      <img className="odc-load-logo col" src="/brand/odyssey-logo-stacked-color.svg" alt="Odyssey" width={102} height={72} />
      <img className="odc-load-logo rev" src="/brand/odyssey-logo-stacked-reverse.svg" alt="Odyssey" width={102} height={72} />
      <div className="odc-load-meta">
        <div className="odc-bar" role="progressbar" aria-label={text} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div className="odc-bar-fill" style={{ transform: `scaleX(${value})` }} />
        </div>
        <p className="odc-load-pct">{pct}%</p>
        <p className="odc-load-text" aria-live="polite">
          {slow ? 'Still working. A slow connection can take a little longer.' : text}
        </p>
      </div>
    </div>
  );
};

/** In-page loader (a page or panel is opening): linked steps and an optional line of text. */
export const InlineLoader: React.FC<{ label?: string; className?: string; compact?: boolean }> = ({ label = 'Loading', className, compact }) => (
  <div className={cn('flex flex-col items-center justify-center gap-4', compact ? 'py-10' : 'flex-1 py-24', className)} role="status" aria-live="polite">
    <LinkedSteps height={compact ? 20 : 26} />
    <p className="text-sm text-slate-600 dark:text-slate-300">{label}</p>
  </div>
);

export default FullScreenLoader;
