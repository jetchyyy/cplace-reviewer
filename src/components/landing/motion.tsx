import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { EASE_EXPO, fmt } from './tokens';


const REVEAL_TAGS = { div: motion.div, article: motion.article, figure: motion.figure, li: motion.li };
type RevealFrom = { x?: number; y?: number; rotate?: number; scale?: number };

/** Fades its content in from `from` the first time it scrolls into view. */
export const Reveal: React.FC<{
  as?: keyof typeof REVEAL_TAGS;
  delay?: number;
  from?: RevealFrom;
  duration?: number;
  className?: string;
  children: React.ReactNode;
}> = ({ as = 'div', delay = 0, from = { y: 28 }, duration = 0.7, className, children }) => {
  const Tag = REVEAL_TAGS[as];
  return (
    <Tag
      initial={{ opacity: 0, ...from }}
      whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration, delay, ease: EASE_EXPO }}
      className={className}
    >
      {children}
    </Tag>
  );
};

/** Words rise out of a mask one after another (the hero headline). */
export const WordRise: React.FC<{ text: string; delay?: number; className?: string }> = ({ text, delay = 0, className }) => (
  <span className={className}>
    {text.split(' ').map((w, i) => (
      <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
        <motion.span
          className="inline-block"
          initial={{ y: '105%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, delay: delay + i * 0.045, ease: EASE_EXPO }}
        >
          {w}
          {' '}
        </motion.span>
      </span>
    ))}
  </span>
);

/** Counts from 0 to `to` once visible; shows the final number straight away when reduced motion is on. */
export const CountUp: React.FC<{ to: number }> = ({ to }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return void setN(to);
    const controls = animate(0, to, { duration: 1.6, ease: EASE_EXPO, onUpdate: (v) => setN(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return <span ref={ref}>{fmt(n)}</span>;
};

/** Thin orange bar at the top that fills as the page is read. */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-50 h-1 origin-left bg-blue-500"
    />
  );
};
