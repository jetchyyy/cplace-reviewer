import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { RANKS } from '../../game/xp';
import { cn } from '../../lib/utils';
import { fmt } from './tokens';
import { Laurel } from '../common/Greek';

/**
 * Signature scroll moment: the app's real rank ladder. Scrolling through the
 * section fills the bar and lights each rank in turn, Reviewee to Board-Ready CPA.
 */
export const RankClimb: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 45%'] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [reached, setReached] = useState(reduce ? RANKS.length - 1 : 0);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reduce) return;
    setReached(Math.min(RANKS.length - 1, Math.floor(v * RANKS.length)));
  });

  const top = RANKS.length - 1;

  return (
    <div ref={ref} className="relative">
      {/* Track: vertical on phones, horizontal from md up */}
      <div aria-hidden className="md:hidden absolute left-[19px] top-5 bottom-5 w-1.5 rounded-full bg-white/10">
        <motion.div style={reduce ? undefined : { scaleY: fill }} className="h-full w-full rounded-full bg-blue-500 origin-top" />
      </div>
      <div aria-hidden className="hidden md:block absolute left-5 right-5 top-[19px] h-1.5 rounded-full bg-white/10">
        <motion.div style={reduce ? undefined : { scaleX: fill }} className="h-full w-full rounded-full bg-blue-500 origin-left" />
      </div>

      <ol className="relative grid gap-7 md:grid-cols-6 md:gap-3">
        {RANKS.map((r, i) => {
          const on = i <= reached;
          return (
            <li key={r.id} className="flex md:flex-col items-center md:items-start gap-4 md:gap-3">
              <motion.span
                animate={{ scale: on ? 1 : 0.8, backgroundColor: on ? '#FF6F07' : '#22374B' }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="relative z-10 w-11 h-11 shrink-0 rounded-full flex items-center justify-center ring-4 ring-navy"
              >
                {/* Reaching the top rank crowns it with laurel */}
                {i === top && on && <Laurel size={76} className="absolute text-blue-400 pointer-events-none" />}
                {i === top ? (
                  <Trophy className={cn('w-5 h-5', on ? 'text-navy' : 'text-slate-400')} />
                ) : (
                  <span className={cn('font-display font-bold text-sm', on ? 'text-navy' : 'text-slate-400')}>{i + 1}</span>
                )}
              </motion.span>
              <motion.div animate={{ opacity: on ? 1 : 0.4, x: on ? 0 : -6 }} transition={{ duration: 0.4 }}>
                <p className={cn('font-display font-semibold leading-tight', i === top ? 'text-blue-400 text-lg' : 'text-warm-white')}>{r.name}</p>
                <p className="text-xs text-slate-400 mt-0.5 tabular-nums">{fmt(r.minXp)} XP</p>
              </motion.div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default RankClimb;
