import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/utils';

/*
 * Greek motifs for the Odyssey brand, drawn in code (no image files):
 * - GreekKey: the running meander band, drawn left to right as it enters view.
 * - MeanderField: a faint meander pattern for navy panels.
 * - Laurel: a victory wreath whose leaves grow in from the stem.
 * All use currentColor, so the brand colour is set with a text-* class.
 */

const UNIT = 12; // one key unit is 12 x 12
const EXPO = [0.16, 1, 0.3, 1] as const;

/** One spiral per unit, hanging from the bottom rail: up, across, down, in. */
const spiral = (x: number) => `M${x + 1.5} 11.5V2.5H${x + 10.5}V9.5H${x + 4}V5H${x + 8}V7.5`;

interface GreekKeyProps {
  /** Number of key units drawn; the band is cropped to its width. */
  units?: number;
  /** Height of the band in px. */
  height?: number;
  /** Draw on scroll into view (default) or on mount. */
  trigger?: 'view' | 'mount';
  delay?: number;
  className?: string;
}

export const GreekKey: React.FC<GreekKeyProps> = ({ units = 120, height = 14, trigger = 'view', delay = 0, className }) => {
  const reduce = useReducedMotion();
  const w = units * UNIT;
  const d = Array.from({ length: units }, (_, i) => spiral(i * UNIT)).join('');
  const draw = reduce
    ? {}
    : {
        initial: { pathLength: 0 },
        ...(trigger === 'view' ? { whileInView: { pathLength: 1 }, viewport: { once: true } } : { animate: { pathLength: 1 } }),
        transition: { duration: 1.8, delay, ease: EXPO },
      };

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} 12`}
      preserveAspectRatio="xMinYMid slice"
      height={height}
      className={cn('block w-full overflow-hidden', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="square"
    >
      <motion.path d={`M0 0.6H${w}M0 11.5H${w}`} {...draw} />
      <motion.path d={d} {...draw} />
    </svg>
  );
};

/** Faint meander pattern filling its parent (position the parent relative). Drifts slowly. */
export const MeanderField: React.FC<{ className?: string; size?: number }> = ({ className, size = 36 }) => {
  const id = useId().replace(/:/g, '');
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <svg className="meander-drift absolute -inset-y-0 -left-[10%] h-full w-[120%]" fill="none" stroke="currentColor" strokeWidth={1}>
        <defs>
          <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" viewBox="0 0 12 12">
            <path d={`M0 11.5H12${spiral(0)}`} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  );
};

/** Victory laurel wreath. Leaves grow in from the bottom up when it enters view. */
export const Laurel: React.FC<{ size?: number; className?: string; leaves?: number; children?: React.ReactNode }> = ({
  size = 120,
  className,
  leaves = 9,
  children,
}) => {
  const reduce = useReducedMotion();
  const cx = 50;
  const cy = 52;
  const R = 38;
  const rad = (deg: number) => (deg * Math.PI) / 180;

  // Left branch climbs from bottom (100deg) to near the top (245deg); right branch mirrors it.
  const branch = (side: 1 | -1) =>
    Array.from({ length: leaves }, (_, i) => {
      const t = i / (leaves - 1);
      const a = side === 1 ? 100 + t * 145 : 80 - t * 145;
      const x = cx + R * Math.cos(rad(a));
      const y = cy + R * Math.sin(rad(a));
      const tangent = side === 1 ? a + 90 : a - 90;
      const scale = 0.85 - t * 0.25; // leaves get smaller toward the tips
      return [
        { x, y, rot: tangent + 35 * side, s: scale, i, k: `o${i}` }, // outer leaf
        { x, y, rot: tangent - 35 * side, s: scale * 0.9, i, k: `i${i}` }, // inner leaf
      ];
    }).flat();

  const stem = (side: 1 | -1) => {
    const a0 = side === 1 ? 100 : 80;
    const a1 = side === 1 ? 245 : -65;
    const p = (a: number) => `${cx + R * Math.cos(rad(a))} ${cy + R * Math.sin(rad(a))}`;
    return `M${p(a0)}A${R} ${R} 0 0 ${side === 1 ? 1 : 0} ${p(a1)}`;
  };

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" fill="currentColor">
        {([1, -1] as const).map((side) => (
          <g key={side}>
            <motion.path
              d={stem(side)}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.4}
              strokeLinecap="round"
              initial={reduce ? undefined : { pathLength: 0 }}
              whileInView={reduce ? undefined : { pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: EXPO }}
            />
            {branch(side).map((l) => (
              <g key={l.k} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}>
                <motion.ellipse
                  cx={5.5 * l.s}
                  cy={0}
                  rx={5.5 * l.s}
                  ry={2 * l.s}
                  style={{ originX: 0, originY: 0.5 }}
                  initial={reduce ? undefined : { scale: 0, opacity: 0 }}
                  whileInView={reduce ? undefined : { scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.15 + l.i * 0.06, ease: EXPO }}
                />
              </g>
            ))}
          </g>
        ))}
      </svg>
      {children && <div className="relative">{children}</div>}
    </div>
  );
};
