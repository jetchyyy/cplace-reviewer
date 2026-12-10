import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ExternalLink, RefreshCw, X } from 'lucide-react';
import { Button } from '../common/Button';
import { api } from '../../lib/api';
import { formatPhp } from '../../lib/plan';
import { cn } from '../../lib/utils';
import type { Subscription, SubscriptionStateResponse } from '../../shared/billing';
import {
  formatBillingDate,
  isLiveSubscription,
  isSafeExternalUrl,
  subscriptionStatusBadge,
} from './billingUi';

interface AutoRenewCardProps {
  subscription: Subscription | null;
  proUntil: string | null;
  onUpdated: (state: SubscriptionStateResponse) => void;
}

/** Shows the user's monthly auto-renew status and lets them turn it off. */
export const AutoRenewCard: React.FC<AutoRenewCardProps> = ({ subscription, proUntil, onUpdated }) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!confirmOpen) return;
    const frame = window.requestAnimationFrame(() => dialogRef.current?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) setConfirmOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [confirmOpen, busy]);

  if (!subscription) return null;

  if (subscription.status === 'cancelled') {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400 px-1">
        Auto-renew is off.
      </p>
    );
  }

  if (!isLiveSubscription(subscription)) return null;

  const badge = subscriptionStatusBadge(subscription.status);
  const nextCharge = formatBillingDate(subscription.nextChargeAt);
  const proUntilText = formatBillingDate(proUntil);
  const isPastDue = subscription.status === 'past_due';
  const finishUrl = subscription.status === 'pending' && isSafeExternalUrl(subscription.checkoutUrl)
    ? subscription.checkoutUrl
    : null;

  const cancelAutoRenew = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await api<SubscriptionStateResponse>('/api/subscription/cancel', { body: {} });
      setConfirmOpen(false);
      onUpdated(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section
        aria-label="Auto-renew"
        className={cn(
          'rounded-2xl bg-white dark:bg-slate-900 border px-5 py-4 space-y-3',
          isPastDue
            ? 'border-red-200 dark:border-red-900/70'
            : 'border-slate-200/80 dark:border-slate-800',
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span
              className={cn(
                'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
                isPastDue
                  ? 'bg-red-50 dark:bg-red-950/40'
                  : 'bg-blue-50 dark:bg-blue-950/40',
              )}
            >
              {isPastDue ? (
                <AlertTriangle className="w-4.5 h-4.5 text-red-600 dark:text-red-400" />
              ) : (
                <RefreshCw className="w-4.5 h-4.5 text-blue-600 dark:text-blue-400" />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display font-bold text-base text-slate-900 dark:text-slate-50">
                  {subscription.planName}
                </p>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                  {formatPhp(subscription.amountPhp)}/month
                </span>
                <span className={cn('text-xs font-semibold px-2.5 py-0.5 rounded-full', badge.cls)}>
                  {badge.text}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                {nextCharge && <span>Next charge around {nextCharge}</span>}
                {proUntilText && <span>Pro until {proUntilText}</span>}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {finishUrl && (
              <a
                href={finishUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 h-9 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 text-xs font-semibold transition-colors"
              >
                Finish setup
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setError(null);
                setConfirmOpen(true);
              }}
            >
              Turn off auto-renew
            </Button>
          </div>
        </div>

        {isPastDue && (
          <p
            role="alert"
            className="text-xs text-red-700 dark:text-red-300 bg-red-50/80 dark:bg-red-950/30 border border-red-200/70 dark:border-red-900/60 rounded-xl px-3.5 py-2.5 leading-relaxed"
          >
            Your last renewal didn&rsquo;t go through. Update your payment in HitPay or pay once to keep Pro.
          </p>
        )}
      </section>

      <AnimatePresence>
        {confirmOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
              onClick={() => {
                if (!busy) setConfirmOpen(false);
              }}
            />
            <motion.div
              ref={dialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cancel-autorenew-title"
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 outline-none"
            >
              <div className="flex items-start justify-between gap-3">
                <h2
                  id="cancel-autorenew-title"
                  className="font-display font-bold text-lg text-slate-900 dark:text-slate-50"
                >
                  Turn off auto-renew?
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    if (!busy) setConfirmOpen(false);
                  }}
                  aria-label="Close dialog"
                  className="p-1.5 -mr-1.5 -mt-1 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {proUntilText
                  ? `You keep Pro until ${proUntilText}. No more charges.`
                  : 'No more automatic charges. Any Pro time on your account stays.'}
              </p>

              {error && (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  disabled={busy}
                  onClick={() => setConfirmOpen(false)}
                >
                  Keep auto-renew
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="md"
                  disabled={busy}
                  onClick={() => void cancelAutoRenew()}
                >
                  {busy ? 'Turning off…' : 'Turn off auto-renew'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AutoRenewCard;
