import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Gift } from 'lucide-react';
import { api } from '../../lib/api';
import { FIVE_PLAN_GRID, FREE_LIMITS, formatPhp } from '../../lib/plan';
import { cn } from '../../lib/utils';
import type { Plan } from '../../shared/billing';
import { MeanderField } from '../common/Greek';
import { Reveal } from './motion';
import { EASE, stagger } from './tokens';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900';

const FALLBACK_FREE_FEATURES = [
  `${FREE_LIMITS.dailyQuestions} questions a day`,
  `${FREE_LIMITS.mockExams} ${FREE_LIMITS.mockExams === 1 ? 'mock board exam' : 'mock board exams'}`,
  `Last ${FREE_LIMITS.mistakes} mistakes`,
  'Every subject and game',
];

const FALLBACK_PRO_FEATURES = [
  'Unlimited questions every day',
  'All mock board exams',
  'Full mistakes pool',
  'Every subject and game',
];

function gridColsFor(count: number): string {
  if (count <= 1) return 'grid-cols-1 max-w-md';
  if (count === 2) return 'grid-cols-1 md:grid-cols-2';
  if (count === 3) return 'grid-cols-1 md:grid-cols-3';
  if (count === 5) return FIVE_PLAN_GRID;
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
}

/** Public pricing cards (data-driven from /api/plans/public with static fallback) and referral strip. */
export const PricingSection: React.FC = () => {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    api<{ plans?: Plan[] }>('/api/plans/public')
      .then((r) => {
        if (cancelled) return;
        const active = Array.isArray(r.plans) ? r.plans.filter((p) => p.active) : [];
        setPlans(active);
      })
      .catch(() => {
        if (!cancelled) setPlans([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToPartner = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById('partner');
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <>
      {plans === null ? (
        <div
          aria-busy="true"
          aria-label="Loading plans"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[0, 1, 2, 3].map((n) => (
            <div
              key={n}
              className="min-h-[340px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 flex flex-col gap-4 animate-pulse motion-reduce:animate-none"
            >
              <div className="h-5 w-24 rounded-md bg-slate-100 dark:bg-slate-800" />
              <div className="h-8 w-28 rounded-md bg-slate-100 dark:bg-slate-800" />
              <div className="space-y-2.5 flex-1 mt-2">
                <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-5/6 rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-4/5 rounded bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="h-11 w-full rounded-xl bg-slate-100 dark:bg-slate-800 mt-auto" />
            </div>
          ))}
        </div>
      ) : plans.length > 0 ? (
        <div className={cn('grid gap-4 items-stretch', gridColsFor(plans.length))}>
          {plans.map((plan, i) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              index={i}
              reduce={Boolean(reduce)}
              onScrollToPartner={scrollToPartner}
            />
          ))}
        </div>
      ) : (
        <FallbackCards reduce={Boolean(reduce)} />
      )}

      <Reveal delay={0.1}>
        <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
          Pay with GCash, Maya or bank transfer. No auto-renewal.
        </p>
      </Reveal>

      {/* Referral strip */}
      <Reveal from={{ y: 32, scale: 0.98 }} delay={0.12} className="mt-8">
        <div className="relative overflow-hidden rounded-3xl bg-navy text-warm-white ring-1 ring-slate-800 px-6 py-7 md:px-10 md:py-8">
          <MeanderField className="text-white/[0.04]" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <span
                aria-hidden
                className="w-12 h-12 shrink-0 rounded-2xl bg-blue-500/15 ring-1 ring-blue-500/30 flex items-center justify-center mt-0.5"
              >
                <Gift className="w-6 h-6 text-blue-400" />
              </span>
              <div>
                <h3 className="font-display font-bold text-xl md:text-2xl text-warm-white tracking-tight">
                  Get Pro free.
                </h3>
                <p className="text-sm md:text-base text-mist mt-1.5 leading-relaxed">
                  Invite friends: when a friend joins with your link and answers 20 questions, you both get 7 days of
                  Pro. Invite 10 and earn a whole review season.
                </p>
              </div>
            </div>
            <Link
              to="/signup"
              className="group inline-flex items-center justify-center h-12 px-6 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 font-semibold active:scale-[0.97] transition shrink-0 w-full md:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              Create a free account
              <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </Reveal>
    </>
  );
};

interface PlanCardProps {
  plan: Plan;
  index: number;
  reduce: boolean;
  onScrollToPartner: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, index, reduce, onScrollToPartner }) => {
  const showPeriod =
    Boolean(plan.periodLabel) &&
    !(plan.kind === 'custom' && plan.periodLabel?.trim().toLowerCase() === 'custom pricing');

  return (
    <Reveal as="article" delay={stagger(index)} from={{ y: 36, scale: 0.96 }} className="h-full">
      <motion.div
        whileHover={reduce ? undefined : { y: -5 }}
        transition={{ duration: 0.25, ease: EASE }}
        className={cn(
          'h-full flex flex-col rounded-2xl bg-white dark:bg-slate-900 p-5 xl:p-6 transition-colors',
          plan.highlight
            ? 'border-2 border-blue-500 shadow-sm'
            : 'border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-900',
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2 min-h-7">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 leading-snug">
            {plan.name}
          </h3>
          {plan.highlight && (
            <span className="shrink-0 text-[11px] uppercase tracking-[0.06em] font-bold px-2.5 py-0.5 rounded-full bg-blue-500 text-slate-900">
              Best value
            </span>
          )}
        </div>

        {/* Price */}
        <div className="mt-4">
          {plan.kind === 'custom' ? (
            <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-slate-50 leading-tight">
              Custom pricing
            </p>
          ) : plan.kind === 'free' ? (
            <p className="font-display font-extrabold text-3xl text-slate-900 dark:text-slate-50 tabular-nums">
              ₱0
            </p>
          ) : (
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-display font-extrabold text-3xl text-slate-900 dark:text-slate-50 tabular-nums">
                {formatPhp(plan.pricePhp ?? 0)}
              </span>
              {plan.comparePhp !== null && (
                <span className="text-sm font-medium text-slate-400 dark:text-slate-500 line-through tabular-nums">
                  {formatPhp(plan.comparePhp)}
                </span>
              )}
            </div>
          )}
          {showPeriod && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
              {plan.periodLabel}
            </p>
          )}
        </div>

        {plan.tagline && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
            {plan.tagline}
          </p>
        )}

        {/* Features */}
        <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200 flex-1">
          {plan.features.map((feat, idx) => (
            <li key={`${plan.id}-f-${idx}`} className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" strokeWidth={2.5} aria-hidden />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          {plan.kind === 'free' && (
            <Link
              to="/signup"
              className={cn(
                'group w-full inline-flex items-center justify-center h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-50 text-sm font-semibold active:scale-[0.97] transition',
                FOCUS_RING,
              )}
            >
              Start free
              <ArrowRight className="w-4 h-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </Link>
          )}

          {plan.kind === 'paid' && (
            <Link
              to="/signup"
              className={cn(
                'group w-full inline-flex items-center justify-center h-11 px-4 rounded-xl text-sm font-semibold active:scale-[0.97] transition',
                plan.highlight
                  ? 'bg-blue-500 hover:bg-blue-400 text-slate-900'
                  : 'bg-slate-900 text-slate-50 dark:bg-blue-500 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-blue-400',
                FOCUS_RING,
              )}
            >
              Get Pro
              <ArrowRight className="w-4 h-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </Link>
          )}

          {plan.kind === 'custom' && (
            <a
              href="#partner"
              onClick={onScrollToPartner}
              className={cn(
                'group w-full inline-flex items-center justify-center h-11 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 text-slate-800 dark:text-slate-100 text-sm font-semibold active:scale-[0.97] transition',
                FOCUS_RING,
              )}
            >
              Partner with us
              <ArrowRight className="w-4 h-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </a>
          )}
        </div>
      </motion.div>
    </Reveal>
  );
};

const FallbackCards: React.FC<{ reduce: boolean }> = ({ reduce }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
    <Reveal as="article" delay={stagger(0)} from={{ y: 36, scale: 0.96 }} className="h-full">
      <motion.div
        whileHover={reduce ? undefined : { y: -5 }}
        transition={{ duration: 0.25, ease: EASE }}
        className="h-full flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-900 p-6 transition-colors"
      >
        <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">Free</h3>
        <div className="mt-4">
          <p className="font-display font-extrabold text-3xl text-slate-900 dark:text-slate-50 tabular-nums">₱0</p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">forever</p>
        </div>
        <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200 flex-1">
          {FALLBACK_FREE_FEATURES.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" strokeWidth={2.5} aria-hidden />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Link
            to="/signup"
            className={cn(
              'group w-full inline-flex items-center justify-center h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-50 text-sm font-semibold active:scale-[0.97] transition',
              FOCUS_RING,
            )}
          >
            Start free
            <ArrowRight className="w-4 h-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </motion.div>
    </Reveal>

    <Reveal as="article" delay={stagger(1)} from={{ y: 36, scale: 0.96 }} className="h-full">
      <motion.div
        whileHover={reduce ? undefined : { y: -5 }}
        transition={{ duration: 0.25, ease: EASE }}
        className="h-full flex flex-col rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-500 shadow-sm p-6 transition-colors"
      >
        <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">Pro</h3>
        <div className="mt-4">
          <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-slate-50 leading-tight">
            Unlimited everything
          </p>
        </div>
        <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200 flex-1">
          {FALLBACK_PRO_FEATURES.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" strokeWidth={2.5} aria-hidden />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Link
            to="/signup"
            className={cn(
              'group w-full inline-flex items-center justify-center h-11 px-4 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 text-sm font-semibold active:scale-[0.97] transition',
              FOCUS_RING,
            )}
          >
            Get Pro
            <ArrowRight className="w-4 h-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </motion.div>
    </Reveal>
  </div>
);

export default PricingSection;
