import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, CreditCard, Info, Lock, RefreshCw, Tag, X } from 'lucide-react';
import { Button } from '../common/Button';
import { StudentEmailStep } from './StudentEmailStep';
import { canOfferAutoRenew, formatBillingDate } from './billingUi';
import { inputClass } from '../auth/styles';
import { api } from '../../lib/api';
import { useSession } from '../../lib/auth';
import { formatPhp } from '../../lib/plan';
import { cn } from '../../lib/utils';
import {
  PROMO_CODE_RE,
  STUDENT_PLAN_ID,
  type CheckoutBody,
  type CheckoutInfo,
  type CheckoutResponse,
  type PaymentMethod,
  type Plan,
  type PromoQuote,
  type SubmitPaymentBody,
  type SubscriptionStartResponse,
} from '../../shared/billing';

interface CheckoutModalProps {
  plan: Plan | null;
  checkout: CheckoutInfo;
  methods: PaymentMethod[];
  /** Confirmed school email, if any. */
  studentEmail: string | null;
  /** Code from the student email's button. */
  studentCode: string | null;
  /** Code from an offer banner or link, applied when checkout opens. */
  promoCode: string | null;
  onClose: () => void;
  onSubmitted: () => void;
}

type BillingChoice = 'one-time' | 'auto-renew';

/** Plan checkout dialog: HitPay online checkout (with optional auto-renew) or manual transfer. */
export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  plan,
  checkout,
  methods,
  studentEmail,
  studentCode,
  promoCode,
  onClose,
  onSubmitted,
}) => {
  const { session } = useSession();
  const [methodId, setMethodId] = useState<number | null>(methods[0]?.id ?? null);
  const [referenceNo, setReferenceNo] = useState('');
  const [payerName, setPayerName] = useState(session?.name ?? '');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Manual payment success (days granted after review) or instant free-promo activation (proUntil).
  const [doneDays, setDoneDays] = useState<number | null>(null);
  const [doneProUntil, setDoneProUntil] = useState<string | null>(null);
  // Online auto-renew opt-in state.
  const [billingChoice, setBillingChoice] = useState<BillingChoice>('one-time');
  const [agreeAutoRenew, setAgreeAutoRenew] = useState(false);
  // Promo code: typed text, and the server's price once applied.
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState<PromoQuote | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoBusy, setPromoBusy] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const defaultPayerRef = useRef(session?.name ?? '');
  defaultPayerRef.current = session?.name ?? '';
  const initialPromoRef = useRef(promoCode);
  initialPromoRef.current = promoCode;

  const planId = plan?.id ?? null;
  const openPlanId = useRef(planId);
  openPlanId.current = planId;
  const [justVerified, setJustVerified] = useState<string | null>(null);
  const [studentProof, setStudentProof] = useState<string | null>(null);
  const schoolEmail = justVerified ?? studentEmail;
  const isStudentPlan = planId === STUDENT_PLAN_ID;
  const studentVerified = Boolean(schoolEmail || studentProof);

  const online = checkout.online;
  const offersAutoRenew = canOfferAutoRenew(checkout, plan);
  const renewing = offersAutoRenew && billingChoice === 'auto-renew';

  const applyPromoForPlan = async (targetPlanId: string, input: string) => {
    const code = input.trim().toUpperCase();
    if (!PROMO_CODE_RE.test(code)) return setPromoError('Enter the promo code exactly as given.');
    setPromoBusy(true);
    setPromoError(null);
    try {
      const q = await api<PromoQuote>('/api/promo/quote', { body: { planId: targetPlanId, code } });
      if (openPlanId.current !== targetPlanId) return; // closed or switched plans meanwhile
      if (q.ok) setPromo(q);
      else setPromoError(q.error ?? 'That promo code isn’t valid.');
    } catch (err) {
      setPromoError((err as Error).message);
    } finally {
      setPromoBusy(false);
    }
  };
  const applyPromoRef = useRef(applyPromoForPlan);
  applyPromoRef.current = applyPromoForPlan;

  // Reset form and manage focus only when opening or switching plans (not when parent refreshes data).
  useEffect(() => {
    if (!planId) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const initialPromo = initialPromoRef.current;
    setMethodId(null);
    setReferenceNo('');
    setPayerName(defaultPayerRef.current);
    setNote('');
    setCopied(false);
    setBusy(false);
    setError(null);
    setDoneDays(null);
    setDoneProUntil(null);
    setBillingChoice('one-time');
    setAgreeAutoRenew(false);
    setPromoOpen(Boolean(initialPromo));
    setPromoInput(initialPromo ?? '');
    setPromo(null);
    setPromoError(null);
    if (initialPromo) void applyPromoRef.current(planId, initialPromo);
    setStudentProof(null);
    const frame = window.requestAnimationFrame(() => dialogRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(frame);
      previousFocusRef.current?.focus();
    };
  }, [planId]);

  // Close on Escape.
  useEffect(() => {
    if (!plan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [plan, onClose]);

  const selectedMethod = methods.find((m) => m.id === methodId) ?? methods[0] ?? null;
  const total = renewing ? (plan?.pricePhp ?? null) : (promo?.finalPhp ?? plan?.pricePhp ?? null);
  /** A 100%-off code on a one-time purchase: nothing to pay. */
  const free = !renewing && promo !== null && total === 0;
  const struckPrice = renewing ? plan?.comparePhp ?? null : (promo ? plan?.pricePhp : plan?.comparePhp) ?? null;

  const applyPromo = (input: string) => {
    if (!plan) return;
    return applyPromoForPlan(plan.id, input);
  };
  const removePromo = () => {
    setPromo(null);
    setPromoInput('');
    setPromoError(null);
  };

  const copyAccountNumber = async () => {
    if (!selectedMethod) return;
    try {
      await navigator.clipboard.writeText(selectedMethod.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: account number stays visible to copy by hand */
    }
  };

  const submitOnline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;

    if (renewing) {
      if (!agreeAutoRenew) {
        setError('Please check the box to confirm monthly auto-renew.');
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const res = await api<SubscriptionStartResponse>('/api/subscription', {
          body: { planId: plan.id },
        });
        window.location.assign(res.url);
      } catch (err) {
        setError((err as Error).message);
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const payload: CheckoutBody = {
        planId: plan.id,
        promoCode: promo?.code,
        studentProof: isStudentPlan && !schoolEmail ? (studentProof ?? undefined) : undefined,
      };
      const res = await api<CheckoutResponse>('/api/checkout', { body: payload });
      if (res.free) {
        setDoneProUntil(res.proUntil);
        setBusy(false);
        onSubmitted();
        return;
      }
      window.location.assign(res.url);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const submitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan || (!selectedMethod && !free)) return;

    const ref = referenceNo.trim();
    const payer = payerName.trim();
    if (!free && (ref.length < 4 || ref.length > 60)) {
      setError('Enter the reference number from your receipt (4 to 60 characters).');
      return;
    }
    if (!free && (!payer || payer.length > 80)) {
      setError('Enter the name on the account you paid from.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const payload: SubmitPaymentBody = {
        planId: plan.id,
        methodId: selectedMethod?.id ?? 0,
        referenceNo: free ? '' : ref,
        payerName: free ? '' : payer,
        note: note.trim() || undefined,
        promoCode: promo?.code,
        studentProof: isStudentPlan && !schoolEmail ? (studentProof ?? undefined) : undefined,
      };
      await api('/api/payments', { body: payload });
      setDoneDays(plan.durationDays ?? 0);
      onSubmitted();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const doneProUntilLabel = formatBillingDate(doneProUntil);
  const modalTitle =
    doneProUntil !== null
      ? 'Pro is on'
      : doneDays !== null
        ? 'Payment submitted'
        : `Get ${plan?.name ?? ''}`;

  return (
    <AnimatePresence>
      {plan && (
        <div className="fixed inset-0 z-[60] flex items-stretch sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative flex flex-col w-full h-full sm:h-auto sm:max-h-[90dvh] sm:max-w-lg bg-white dark:bg-slate-900 sm:rounded-3xl sm:border sm:border-slate-200 dark:sm:border-slate-800 shadow-xl overflow-hidden outline-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 pt-[calc(env(safe-area-inset-top)+1rem)] sm:pt-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
                  <CreditCard className="w-4.5 h-4.5 text-blue-600 dark:text-blue-400" />
                </span>
                <h2 id="checkout-title" className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 truncate">
                  {modalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkout"
                className="p-2 -mr-1 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] sm:pb-6">
              {doneProUntil !== null ? (
                <div className="py-6 text-center space-y-4">
                  <span className="w-12 h-12 rounded-full bg-green-500 inline-flex items-center justify-center">
                    <Check className="w-6 h-6 text-white" strokeWidth={3} />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                      {doneProUntilLabel ? `Pro is on until ${doneProUntilLabel}` : 'Pro is on!'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                      Your promo code covered the full price. All Pro features are unlocked right now.
                    </p>
                  </div>
                  <div className="pt-2">
                    <Button variant="accent" size="lg" fullWidth onClick={onClose}>
                      Done
                    </Button>
                  </div>
                </div>
              ) : doneDays !== null ? (
                <div className="py-6 text-center space-y-4">
                  <span className="w-12 h-12 rounded-full bg-green-500 inline-flex items-center justify-center">
                    <Check className="w-6 h-6 text-white" strokeWidth={3} />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                      We got your payment details
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                      We&rsquo;ll verify your payment within 24 hours and add{' '}
                      {doneDays > 0 ? `${doneDays} ${doneDays === 1 ? 'day' : 'days'} of Pro` : 'your Pro days'}.
                      You&rsquo;ll see it on this page.
                    </p>
                  </div>
                  <div className="pt-2">
                    <Button variant="accent" size="lg" fullWidth onClick={onClose}>
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Plan summary */}
                  <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Selected plan
                      </p>
                      <p className="font-display font-bold text-base text-slate-900 dark:text-slate-50 truncate mt-0.5">
                        {plan.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {renewing
                          ? 'Renews every month · Cancel any time'
                          : plan.durationDays
                            ? `Adds ${plan.durationDays} days of Pro · One-time payment`
                            : plan.periodLabel ?? 'One-time payment'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {struckPrice !== null && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 line-through tabular-nums">
                          {formatPhp(struckPrice)}
                        </p>
                      )}
                      <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-slate-50 tabular-nums">
                        {total !== null ? formatPhp(total) : '—'}
                        {renewing && (
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-0.5">
                            /mo
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* The school email or ID comes before payment, so nobody pays and then finds out they don't qualify. */}
                  {isStudentPlan && !studentVerified ? (
                    <StudentEmailStep initialCode={studentCode} onVerified={setJustVerified} onProofSelected={setStudentProof} />
                  ) : (
                    <>
                      {isStudentPlan && (
                        schoolEmail ? (
                          <p className="flex items-center gap-1.5 text-sm text-green-700 dark:text-green-400 break-all">
                            <Check className="w-4 h-4 shrink-0" /> Student confirmed: {schoolEmail}
                          </p>
                        ) : (
                          <div className="flex items-center justify-between gap-2 text-sm text-green-700 dark:text-green-400">
                            <span className="flex items-center gap-1.5">
                              <Check className="w-4 h-4 shrink-0" /> School ID / proof attached
                            </span>
                            <button
                              type="button"
                              onClick={() => setStudentProof(null)}
                              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                            >
                              Change
                            </button>
                          </div>
                        )
                      )}

                      {/* Online mode: Pay once vs Renew every month */}
                      {offersAutoRenew && (
                        <div className="space-y-2.5">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            How would you like to pay?
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Billing frequency">
                            <button
                              type="button"
                              role="radio"
                              aria-checked={!renewing}
                              onClick={() => {
                                setBillingChoice('one-time');
                                setError(null);
                              }}
                              className={cn(
                                'text-left rounded-2xl border p-3.5 transition-colors',
                                !renewing
                                  ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
                                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60',
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-sm text-slate-900 dark:text-slate-50">
                                  Pay once
                                </span>
                                <span
                                  className={cn(
                                    'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                                    !renewing
                                      ? 'border-blue-600 dark:border-blue-400'
                                      : 'border-slate-300 dark:border-slate-600',
                                  )}
                                >
                                  {!renewing && <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" />}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                One-time payment, doesn&rsquo;t renew
                              </p>
                            </button>

                            <button
                              type="button"
                              role="radio"
                              aria-checked={renewing}
                              onClick={() => {
                                setBillingChoice('auto-renew');
                                setError(null);
                              }}
                              className={cn(
                                'text-left rounded-2xl border p-3.5 transition-colors',
                                renewing
                                  ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
                                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60',
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-sm text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
                                  <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                                  Renew every month
                                </span>
                                <span
                                  className={cn(
                                    'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                                    renewing
                                      ? 'border-blue-600 dark:border-blue-400'
                                      : 'border-slate-300 dark:border-slate-600',
                                  )}
                                >
                                  {renewing && <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" />}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                                {plan.pricePhp !== null ? `${formatPhp(plan.pricePhp)}/month · ` : ''}Cancel any time
                              </p>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Promo code (hidden when renewing) */}
                      {!renewing && (
                        promo ? (
                          <div className="rounded-2xl border border-green-200 dark:border-green-900/60 bg-green-50 dark:bg-green-950/30 p-4 flex items-center justify-between gap-3">
                            <div className="min-w-0 text-sm">
                              <p className="font-semibold text-green-800 dark:text-green-300 flex items-center gap-1.5">
                                <Tag className="w-4 h-4" /> {promo.code} applied
                              </p>
                              <p className="text-green-700 dark:text-green-400 mt-0.5 tabular-nums">
                                {promo.kind === 'percent' ? `${promo.value}% off` : `${formatPhp(promo.value ?? 0)} off`}: you save {formatPhp(promo.discountPhp ?? 0)}
                              </p>
                            </div>
                            <button type="button" onClick={removePromo} className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline shrink-0">
                              Remove
                            </button>
                          </div>
                        ) : promoOpen ? (
                          <div>
                            <div className="flex gap-2">
                              <input
                                className={cn(inputClass, 'uppercase tracking-wider')}
                                value={promoInput}
                                onChange={(e) => {
                                  setPromoInput(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 30));
                                  setPromoError(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    void applyPromo(promoInput);
                                  }
                                }}
                                placeholder="PROMO CODE"
                                aria-label="Promo code"
                                autoComplete="off"
                                autoCapitalize="characters"
                              />
                              <Button type="button" variant="secondary" onClick={() => applyPromo(promoInput)} disabled={promoBusy || !promoInput} className="shrink-0">
                                {promoBusy ? 'Checking…' : 'Apply'}
                              </Button>
                            </div>
                            {promoError && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mt-1.5">{promoError}</p>}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPromoOpen(true)}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            <Tag className="w-4 h-4" /> Have a promo code?
                          </button>
                        )
                      )}

                      {online ? (
                        <form onSubmit={submitOnline} className="space-y-4">
                          {renewing ? (
                            <>
                              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed space-y-1.5">
                                <p>
                                  <strong className="tabular-nums">{formatPhp(plan.pricePhp ?? 0)}</strong> charged every month until you cancel. Cancel any time on this page. Promo codes don&rsquo;t apply to auto-renew.
                                </p>
                              </div>

                              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={agreeAutoRenew}
                                  onChange={(e) => {
                                    setAgreeAutoRenew(e.target.checked);
                                    setError(null);
                                  }}
                                  disabled={busy}
                                  className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 shrink-0"
                                />
                                <span className="text-sm text-slate-700 dark:text-slate-200 leading-snug">
                                  I agree to be charged{' '}
                                  <span className="font-semibold tabular-nums">{formatPhp(plan.pricePhp ?? 0)}</span>{' '}
                                  monthly until I cancel{' '}
                                  <Link
                                    to="/terms#auto-renew"
                                    onClick={onClose}
                                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                  >
                                    (Terms)
                                  </Link>
                                  .
                                </span>
                              </label>
                            </>
                          ) : free ? (
                            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-700 dark:text-slate-200">
                              This code covers the full price, so there&rsquo;s nothing to pay. Claim {plan.durationDays ?? ''} days of Pro right away.
                            </div>
                          ) : null}

                          {error && (
                            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                              {error}
                            </p>
                          )}

                          <Button
                            type="submit"
                            variant="accent"
                            size="lg"
                            fullWidth
                            disabled={busy || (renewing && !agreeAutoRenew)}
                          >
                            {busy
                              ? free
                                ? 'Activating Pro…'
                                : 'Opening HitPay…'
                              : renewing
                                ? `Continue to HitPay (${formatPhp(plan.pricePhp ?? 0)}/mo)`
                                : free
                                  ? 'Claim free Pro'
                                  : `Pay ${total !== null ? formatPhp(total) : ''} with HitPay`}
                          </Button>

                          {!free && (
                            <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 text-center">
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                              <span>Secure checkout by HitPay — GCash, Maya, cards, QR Ph and more.</span>
                            </p>
                          )}
                        </form>
                      ) : (
                        <>
                          {free ? (
                            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-700 dark:text-slate-200">
                              This code covers the full price, so there&rsquo;s nothing to pay. Submit to claim {plan.durationDays ?? ''} days of Pro; we&rsquo;ll confirm it within 24 hours.
                            </div>
                          ) : null}

                          {/* Step 2: Payment method (manual) */}
                          {free ? null : methods.length === 0 ? (
                            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 flex items-start gap-3">
                              <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                                Payments open soon. Message us on the{' '}
                                <Link
                                  to="/feedback"
                                  onClick={onClose}
                                  className="font-semibold text-blue-600 dark:text-blue-400 underline underline-offset-2 hover:text-blue-700 dark:hover:text-blue-300"
                                >
                                  Send feedback
                                </Link>{' '}
                                page.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <div className="flex items-baseline justify-between gap-2">
                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                  1. Send {total !== null ? formatPhp(total) : 'payment'}
                                </p>
                                {methods.length > 1 && (
                                  <span className="text-xs text-slate-500 dark:text-slate-400">Choose a method</span>
                                )}
                              </div>

                              {methods.length > 1 && (
                                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Payment method">
                                  {methods.map((m) => {
                                    const active = selectedMethod?.id === m.id;
                                    return (
                                      <button
                                        key={m.id}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        onClick={() => {
                                          setMethodId(m.id);
                                          setCopied(false);
                                          setError(null);
                                        }}
                                        className={cn(
                                          'px-3.5 py-2 rounded-xl border text-sm font-semibold transition-colors',
                                          active
                                            ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800',
                                        )}
                                      >
                                        {m.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}

                              {selectedMethod && (
                                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4 space-y-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                                      {selectedMethod.label}
                                    </span>
                                  </div>

                                  <div className="space-y-2.5 text-sm">
                                    <div>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">Account name</p>
                                      <p className="font-semibold text-slate-900 dark:text-slate-50">{selectedMethod.accountName}</p>
                                    </div>

                                    <div>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">Account number</p>
                                      <div className="flex items-center justify-between gap-2 mt-0.5">
                                        <p className="font-display font-bold text-base text-slate-900 dark:text-slate-50 tracking-wide tabular-nums break-all">
                                          {selectedMethod.accountNumber}
                                        </p>
                                        <button
                                          type="button"
                                          onClick={copyAccountNumber}
                                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0 transition-colors"
                                        >
                                          {copied ? <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                                          {copied ? 'Copied' : 'Copy'}
                                        </button>
                                      </div>
                                    </div>

                                    {selectedMethod.instructions && (
                                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1 border-t border-slate-100 dark:border-slate-800">
                                        {selectedMethod.instructions}
                                      </p>
                                    )}
                                  </div>

                                  {selectedMethod.qrImage && (
                                    <div className="pt-2 flex flex-col items-center">
                                      <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                                        <img
                                          src={selectedMethod.qrImage}
                                          alt={`${selectedMethod.label} QR code`}
                                          className="w-44 h-44 object-contain"
                                        />
                                      </div>
                                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                                        Scan with your {selectedMethod.label} app
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Step 3: Payment confirmation form (manual) */}
                          <form onSubmit={submitManual} className="space-y-4">
                            {!free && (
                              <>
                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                  2. Submit your receipt details
                                </p>

                                <label className="block">
                                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                                    Reference number
                                  </span>
                                  <input
                                    className={cn(inputClass, 'tabular-nums')}
                                    value={referenceNo}
                                    onChange={(e) => {
                                      setReferenceNo(e.target.value);
                                      setError(null);
                                    }}
                                    maxLength={60}
                                    placeholder="e.g. 9012 3456 7890"
                                    autoComplete="off"
                                    disabled={methods.length === 0 || busy}
                                    required
                                  />
                                </label>

                                <label className="block">
                                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                                    Name on the paying account
                                  </span>
                                  <input
                                    className={inputClass}
                                    value={payerName}
                                    onChange={(e) => {
                                      setPayerName(e.target.value);
                                      setError(null);
                                    }}
                                    maxLength={80}
                                    placeholder="Juan Dela Cruz"
                                    disabled={methods.length === 0 || busy}
                                    required
                                  />
                                </label>
                              </>
                            )}

                            <label className="block">
                              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                                Note <span className="font-normal text-slate-400">(optional)</span>
                              </span>
                              <textarea
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                maxLength={300}
                                rows={2}
                                placeholder="Anything helpful, e.g. sent from a parent's GCash"
                                disabled={(methods.length === 0 && !free) || busy}
                                className={cn(inputClass, 'h-auto py-3 resize-y')}
                              />
                            </label>

                            {error && (
                              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                                {error}
                              </p>
                            )}

                            <Button
                              type="submit"
                              variant="accent"
                              size="lg"
                              fullWidth
                              disabled={(methods.length === 0 && !free) || busy}
                            >
                              {busy ? 'Submitting…' : free ? 'Claim free Pro' : 'Submit payment'}
                            </Button>
                          </form>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CheckoutModal;
