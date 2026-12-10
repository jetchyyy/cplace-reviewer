import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, Crown, ExternalLink, Gift, HelpCircle, Receipt } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Button } from '../components/common/Button';
import { InlineLoader } from '../components/common/Loader';
import { AutoRenewCard } from '../components/plans/AutoRenewCard';
import { CheckoutModal } from '../components/plans/CheckoutModal';
import { CheckoutReturn, type ReturnIntent } from '../components/plans/CheckoutReturn';
import { PartnerInquirySection } from '../components/plans/PartnerInquirySection';
import {
  canFinishPayment,
  formatBillingDate,
  parsePositiveIntParam,
  partialRefundLabel,
  paymentProviderLabels,
  paymentStatusBadge,
} from '../components/plans/billingUi';
import { api } from '../lib/api';
import { useSession } from '../lib/auth';
import { FIVE_PLAN_GRID, FREE_LIMITS, formatPhp } from '../lib/plan';
import { proDaysLeft } from '../lib/referral';
import { cn } from '../lib/utils';
import {
  CHECKOUT_RETURN_PARAM,
  PROMO_HASH_RE,
  STUDENT_PLAN_ID,
  SUBSCRIPTION_RETURN_PARAM,
  type Plan,
  type PlansResponse,
  type SubscriptionStateResponse,
} from '../shared/billing';
import { STUDENT_CODE_HASH_RE } from '../shared/emails';

const COMPARISON_ROWS = [
  { label: 'Questions per day', free: `${FREE_LIMITS.dailyQuestions}`, pro: 'Unlimited' },
  { label: 'Mock board exams', free: `${FREE_LIMITS.mockExams}`, pro: 'All' },
  { label: 'Mistakes pool', free: `Last ${FREE_LIMITS.mistakes}`, pro: 'All' },
  { label: 'Analytics', free: 'Basic', pro: 'Full' },
  { label: 'Invite friends for free Pro', free: 'Yes', pro: 'Yes' },
] as const;

function readReturnIntent(search: string): ReturnIntent | null {
  const params = new URLSearchParams(search);
  const checkoutId = parsePositiveIntParam(params.get(CHECKOUT_RETURN_PARAM));
  if (checkoutId !== null) return { kind: 'checkout', id: checkoutId };
  const subscriptionId = parsePositiveIntParam(params.get(SUBSCRIPTION_RETURN_PARAM));
  if (subscriptionId !== null) return { kind: 'subscription', id: subscriptionId };
  return null;
}

/** Plans page: compare Free & Pro, pay online or manually, manage auto-renew, or inquire for a school/council. */
const Plans: React.FC = () => {
  const [data, setData] = useState<PlansResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checkoutPlan, setCheckoutPlan] = useState<Plan | null>(null);
  // The student email's button links here with its code; open checkout with it filled in, once.
  const [studentCode, setStudentCode] = useState(() => STUDENT_CODE_HASH_RE.exec(window.location.hash)?.[1] ?? null);
  const linkHandled = useRef(false);
  // From an offer banner or a shared /plans#promo=CODE link; filled in at checkout.
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const { hash, search } = useLocation();
  const navigate = useNavigate();
  const { offer, setProUntil } = useSession();
  const [returnIntent, setReturnIntent] = useState<ReturnIntent | null>(() => readReturnIntent(search));

  const load = useCallback((silent = false) => {
    if (!silent) setError(null);
    api<PlansResponse>('/api/plans')
      .then(setData)
      .catch((e: Error) => {
        if (!silent) setError(e.message);
      });
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  // A payment confirmed here unlocks Pro across the app right away.
  useEffect(() => {
    if (data) setProUntil(data.proUntil);
  }, [data, setProUntil]);

  useEffect(() => {
    const next = readReturnIntent(search);
    if (next) setReturnIntent(next);
  }, [search]);

  useEffect(() => {
    if (!data || !studentCode || linkHandled.current) return;
    linkHandled.current = true;
    window.history.replaceState(window.history.state, '', window.location.pathname);
    setCheckoutPlan(data.plans.find((p) => p.id === STUDENT_PLAN_ID && p.active) ?? null);
  }, [data, studentCode]);

  useEffect(() => {
    const code = PROMO_HASH_RE.exec(hash)?.[1].toUpperCase();
    if (!data || !code) return;
    navigate('/plans', { replace: true });
    setPromoCode(code);
    // A one-plan offer goes straight to that plan's checkout.
    if (offer?.code === code && offer.plan) setCheckoutPlan(data.plans.find((p) => p.id === offer.plan?.id && p.active) ?? null);
  }, [data, hash, offer, navigate]);

  const clearReturnQuery = useCallback(() => {
    navigate('/plans', { replace: true });
  }, [navigate]);

  const applySubscriptionState = useCallback(
    (state: SubscriptionStateResponse) => {
      setData((prev) =>
        prev ? { ...prev, subscription: state.subscription, proUntil: state.proUntil } : prev,
      );
      load(true);
    },
    [load],
  );

  if (error) {
    return (
      <PageWrapper>
        <div className="max-w-xl mx-auto py-8 space-y-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
          <Button variant="secondary" size="sm" onClick={() => load(false)}>
            Try again
          </Button>
        </div>
      </PageWrapper>
    );
  }

  if (!data) return <InlineLoader label="Loading plans" />;

  const daysLeft = proDaysLeft(data.proUntil);
  const isPro = daysLeft > 0;
  const proUntilLabel = formatBillingDate(data.proUntil);
  const activePlans = data.plans.filter((p) => p.active);
  const activeMethods = data.methods.filter((m) => m.active);
  const hasAutoRenewPlan = data.checkout.online && data.checkout.autoRenew && activePlans.some((p) => p.autoRenew);

  const scrollToPartner = () => {
    const el = document.getElementById('partner');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReturnTryAgain = (intent: ReturnIntent) => {
    setReturnIntent(null);
    const matchingPlanId =
      intent.kind === 'checkout'
        ? data.payments.find((p) => p.id === intent.id)?.planId
        : data.subscription?.id === intent.id
          ? data.subscription.planId
          : undefined;
    const planToOpen = matchingPlanId
      ? activePlans.find((p) => p.id === matchingPlanId && p.kind === 'paid') ?? null
      : null;
    if (planToOpen) {
      setCheckoutPlan(planToOpen);
    } else {
      document.getElementById('available-plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <PageWrapper>
      <div className="max-w-6xl w-full mx-auto space-y-10 pb-6">
        {/* Header */}
        <header className="space-y-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Crown className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              <h1 className="font-display font-extrabold text-2xl md:text-3xl text-slate-900 dark:text-slate-50">
                Plans
              </h1>
            </div>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
              Free stays free forever. Pro removes the limits so you can review as much as you want.
            </p>
          </div>

          {returnIntent && (
            <CheckoutReturn
              intent={returnIntent}
              onClearQuery={clearReturnQuery}
              onResolved={() => load(true)}
              onSubscriptionSynced={applySubscriptionState}
              onTryAgain={handleReturnTryAgain}
              onDismiss={() => {
                setReturnIntent(null);
                if (readReturnIntent(search)) clearReturnQuery();
              }}
            />
          )}

          {isPro && proUntilLabel && (
            <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-blue-500/15 dark:bg-blue-500/20 flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </span>
                <div>
                  <p className="font-semibold text-sm md:text-base text-slate-900 dark:text-slate-50">
                    You have Pro: {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left (until {proUntilLabel})
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Buying another pass adds days on top of your current Pro time.
                  </p>
                </div>
              </div>
            </div>
          )}

          <AutoRenewCard
            subscription={data.subscription}
            proUntil={data.proUntil}
            onUpdated={applySubscriptionState}
          />

          {promoCode && (
            <p role="status" className="rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 px-5 py-4 text-sm text-slate-800 dark:text-slate-100">
              Promo code <strong>{promoCode}</strong> will be filled in when you choose a plan.
            </p>
          )}
        </header>

        {/* Plan cards */}
        <section id="available-plans" aria-label="Available plans">
          <div className={cn('grid gap-5 items-stretch', activePlans.length === 5 ? FIVE_PLAN_GRID : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4')}>
            {activePlans.map((plan, index) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                index={index}
                isPro={isPro}
                onSelectPaid={() => setCheckoutPlan(plan)}
                onSelectCustom={scrollToPartner}
              />
            ))}
          </div>
        </section>

        {/* Free vs Pro comparison */}
        <section
          aria-labelledby="compare-heading"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 id="compare-heading" className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
              Free vs Pro
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <th scope="col" className="py-3 px-6 font-semibold">Feature</th>
                  <th scope="col" className="py-3 px-4 font-semibold w-32 sm:w-40">Free</th>
                  <th scope="col" className="py-3 px-6 font-semibold w-32 sm:w-40 text-blue-600 dark:text-blue-400">Pro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="py-3.5 px-6 font-medium text-slate-800 dark:text-slate-100">
                      {row.label}
                    </th>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 tabular-nums">
                      {row.free}
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-slate-900 dark:text-slate-50">
                      {row.pro}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* My payments */}
        {data.payments.length > 0 && (
          <section
            aria-labelledby="payments-heading"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6"
          >
            <h2 id="payments-heading" className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-4">
              <Receipt className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              My payments
            </h2>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.payments.map((p) => {
                const badge = paymentStatusBadge(p);
                const partialRefund = partialRefundLabel(p);
                const providerLabels = paymentProviderLabels(p);
                const paymentDate = formatBillingDate(p.paidAt ?? p.createdAt);
                const finishable = canFinishPayment(p);

                const metaParts: string[] = [];
                if (p.provider === 'hitpay') {
                  metaParts.push(...providerLabels);
                  if (p.referenceNo) metaParts.push(`Ref: ${p.referenceNo}`);
                } else {
                  if (p.referenceNo) metaParts.push(`Ref: ${p.referenceNo}`);
                  metaParts.push(...providerLabels);
                }
                if (p.promoCode) {
                  metaParts.push(`Promo ${p.promoCode} (−${formatPhp(p.discountPhp)})`);
                }
                if (paymentDate) {
                  metaParts.push(paymentDate);
                }

                return (
                  <li key={p.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {p.planName}
                          <span className="font-display font-bold text-slate-700 dark:text-slate-200 ml-2 tabular-nums">
                            {formatPhp(p.amountPhp)}
                          </span>
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                          {metaParts.map((part, idx) => (
                            <span key={`${part}-${idx}`}>
                              {idx > 0 ? `· ${part}` : part}
                            </span>
                          ))}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full', badge.cls)}>
                          {badge.text}
                        </span>
                        {partialRefund && (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 tabular-nums">
                            {partialRefund}
                          </span>
                        )}
                      </div>
                    </div>

                    {finishable && (
                      <div>
                        <a
                          href={p.checkoutUrl}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Finish payment
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

                    {p.status === 'rejected' && p.adminNote && (
                      <p className="text-xs text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-950/20 rounded-lg px-3 py-2">
                        Note: {p.adminNote}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Schools & Councils */}
        <PartnerInquirySection />

        {/* FAQ */}
        <section aria-labelledby="faq-heading" className="space-y-4">
          <h2 id="faq-heading" className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Common questions
          </h2>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            <FaqItem question="How do I pay?">
              {data.checkout.online
                ? 'Pick a Pro plan and pay online through HitPay using GCash, Maya, cards, QR Ph, and more. Your Pro access starts as soon as HitPay confirms your payment.'
                : 'Pick a Pro plan, send the exact amount via GCash, Maya, or bank transfer using the account details shown in checkout, then submit your reference number.'}
            </FaqItem>
            <FaqItem question={data.checkout.online ? 'When does Pro start?' : 'How long does verification take?'}>
              {data.checkout.online
                ? 'Right away. Pro starts as soon as HitPay confirms your payment, usually within seconds.'
                : 'Within 24 hours. Once we verify your reference number, we add the Pro days to your account and update the status on this page.'}
            </FaqItem>
            {activePlans.some((p) => p.id === STUDENT_PLAN_ID) && (
              <FaqItem question="Who can get the student plan?">
                Enrolled students with a school email (such as .edu.ph, .edu, or @phinmaed.com) or a photo of their school ID
                or current enrollment form. School emails are confirmed with a code once a year, and each school email works
                on one account.
              </FaqItem>
            )}
            <FaqItem question="Does it auto-renew?">
              {hasAutoRenewPlan
                ? 'Only if you turn it on. One-time plans never renew. Monthly auto-renew is opt-in during checkout, and you can turn it off any time on this page.'
                : 'One-time plans never renew. Auto-renew is opt-in only when offered on eligible monthly plans.'}
            </FaqItem>
            <FaqItem question="Can I get Pro free?">
              Yes. Invite friends to review on CEEPA and earn free Pro days when they join and answer questions.{' '}
              <Link to="/refer" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Go to Refer &amp; earn
              </Link>
              .
            </FaqItem>
            <FaqItem question="What happens when Pro ends?">
              Your account goes back to the Free plan and you keep all your progress, streaks, flashcards, and quiz
              history.
            </FaqItem>
          </div>
        </section>
      </div>

      <CheckoutModal
        plan={checkoutPlan}
        checkout={data.checkout}
        methods={activeMethods}
        studentEmail={data.studentEmail}
        studentCode={studentCode}
        promoCode={promoCode}
        onClose={() => {
          setCheckoutPlan(null);
          setStudentCode(null);
        }}
        onSubmitted={() => load(true)}
      />
    </PageWrapper>
  );
};

interface PlanCardProps {
  plan: Plan;
  index: number;
  isPro: boolean;
  onSelectPaid: () => void;
  onSelectCustom: () => void;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, index, isPro, onSelectPaid, onSelectCustom }) => {
  const showPeriodLabel =
    plan.periodLabel &&
    !(plan.kind === 'custom' && plan.periodLabel.trim().toLowerCase() === 'custom pricing');

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className={cn(
        'relative flex flex-col rounded-2xl bg-white dark:bg-slate-900 p-6',
        plan.highlight
          ? 'border-2 border-blue-500 shadow-sm'
          : 'border border-slate-200/80 dark:border-slate-800',
      )}
    >
      <div className="flex items-start justify-between gap-2 min-h-7">
        <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
          {plan.name}
        </h2>
        {plan.highlight && (
          <span className="shrink-0 text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500 text-slate-900">
            Best value
          </span>
        )}
      </div>

      {/* Price */}
      <div className="mt-4">
        {plan.kind === 'custom' ? (
          <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-slate-50">
            Custom pricing
          </p>
        ) : (
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-display font-extrabold text-3xl text-slate-900 dark:text-slate-50 tabular-nums">
              {formatPhp(plan.pricePhp ?? 0)}
            </span>
            {plan.kind === 'paid' && plan.comparePhp !== null && (
              <span className="text-sm font-medium text-slate-400 dark:text-slate-500 line-through tabular-nums">
                {formatPhp(plan.comparePhp)}
              </span>
            )}
          </div>
        )}
        {showPeriodLabel && (
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
            {plan.periodLabel}
          </p>
        )}
      </div>

      {plan.tagline && (
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
          {plan.tagline}
        </p>
      )}

      {/* Features */}
      <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200 flex-1">
        {plan.features.map((feat) => (
          <li key={feat} className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      {/* Action */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
        {plan.kind === 'free' && (
          <>
            <div
              className={cn(
                'w-full h-11 rounded-xl flex items-center justify-center text-sm font-semibold',
                !isPro
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  : 'border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400',
              )}
            >
              {!isPro ? 'Your current plan' : 'Always free'}
            </div>
            <Link
              to="/refer"
              className="flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline py-1"
            >
              <Gift className="w-3.5 h-3.5 shrink-0" />
              Get Pro free by inviting friends
            </Link>
          </>
        )}

        {plan.kind === 'paid' && (
          <Button
            variant={plan.highlight ? 'accent' : 'primary'}
            fullWidth
            onClick={onSelectPaid}
          >
            Get {plan.name}
          </Button>
        )}

        {plan.kind === 'custom' && (
          <Button variant="secondary" fullWidth onClick={onSelectCustom}>
            Partner with us
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        )}
      </div>
    </motion.article>
  );
};

const FaqItem: React.FC<{ question: string; children: React.ReactNode }> = ({ question, children }) => (
  <details className="group px-6 py-4">
    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-semibold text-sm text-slate-900 dark:text-slate-100 [&::-webkit-details-marker]:hidden">
      <span>{question}</span>
      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 group-open:rotate-180" />
    </summary>
    <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      {children}
    </p>
  </details>
);

export default Plans;
