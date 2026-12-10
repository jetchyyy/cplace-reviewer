import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, ExternalLink, Loader2, X } from 'lucide-react';
import { Button } from '../common/Button';
import { ApiError, api } from '../../lib/api';
import type { CheckoutVerifyResponse, Subscription, SubscriptionStateResponse } from '../../shared/billing';
import { formatBillingDate, isSafeExternalUrl } from './billingUi';

export type ReturnIntent =
  | { kind: 'checkout'; id: number }
  | { kind: 'subscription'; id: number };

interface CheckoutReturnProps {
  intent: ReturnIntent;
  onClearQuery: () => void;
  onResolved: () => void;
  onSubscriptionSynced: (state: SubscriptionStateResponse) => void;
  onTryAgain: (intent: ReturnIntent) => void;
  onDismiss: () => void;
}

const POLL_MS = 3_000;
const CHECKOUT_MAX_TRIES = 20; // ~60 s (attempt 0 + 19 waits of 3 s = 57 s)
const SUBSCRIPTION_MAX_TRIES = 5;

type ReturnState =
  | { phase: 'polling' }
  | { phase: 'checkout_approved'; proUntil: string | null }
  | { phase: 'checkout_failed' }
  | { phase: 'checkout_refunded' }
  | { phase: 'checkout_waiting' }
  | { phase: 'sub_active'; proUntil: string | null }
  | { phase: 'sub_pending'; checkoutUrl: string | null }
  | { phase: 'sub_past_due' }
  | { phase: 'sub_failed' }
  | { phase: 'error'; message: string };

/** Verifies a HitPay checkout or auto-renew return and removes the URL query param once settled. */
export const CheckoutReturn: React.FC<CheckoutReturnProps> = ({
  intent,
  onClearQuery,
  onResolved,
  onSubscriptionSynced,
  onTryAgain,
  onDismiss,
}) => {
  const [state, setState] = useState<ReturnState>({ phase: 'polling' });

  const callbacksRef = useRef({ onClearQuery, onResolved, onSubscriptionSynced });
  callbacksRef.current = { onClearQuery, onResolved, onSubscriptionSynced };

  const intentKind = intent.kind;
  const intentId = intent.id;

  useEffect(() => {
    let cancelled = false;
    let timer: number | null = null;
    setState({ phase: 'polling' });

    const schedule = (fn: () => void) => {
      if (cancelled) return;
      timer = window.setTimeout(fn, POLL_MS);
    };

    const finishCheckout = (next: ReturnState, refreshData: boolean) => {
      if (cancelled) return;
      setState(next);
      callbacksRef.current.onClearQuery();
      if (refreshData) callbacksRef.current.onResolved();
    };

    const pollCheckout = async (attempt: number) => {
      if (cancelled) return;
      try {
        const res = await api<CheckoutVerifyResponse>('/api/checkout/verify', {
          body: { paymentId: intentId },
        });
        if (cancelled) return;

        if (res.status === 'approved') {
          finishCheckout({ phase: 'checkout_approved', proUntil: res.proUntil }, true);
          return;
        }
        if (res.status === 'expired' || res.status === 'rejected') {
          finishCheckout({ phase: 'checkout_failed' }, true);
          return;
        }
        if (res.status === 'refunded') {
          finishCheckout({ phase: 'checkout_refunded' }, true);
          return;
        }
        // Still pending
        if (attempt + 1 < CHECKOUT_MAX_TRIES) {
          schedule(() => void pollCheckout(attempt + 1));
        } else {
          finishCheckout({ phase: 'checkout_waiting' }, true);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError) {
          if (err.status === 429) {
            finishCheckout({ phase: 'checkout_waiting' }, true);
            return;
          }
          if (err.status >= 400 && err.status < 500) {
            finishCheckout({ phase: 'error', message: err.message }, false);
            return;
          }
        }
        if (attempt + 1 < CHECKOUT_MAX_TRIES) {
          schedule(() => void pollCheckout(attempt + 1));
        } else {
          finishCheckout({ phase: 'checkout_waiting' }, true);
        }
      }
    };

    const finishSubscription = (next: ReturnState, syncResult?: SubscriptionStateResponse) => {
      if (cancelled) return;
      setState(next);
      callbacksRef.current.onClearQuery();
      if (syncResult) callbacksRef.current.onSubscriptionSynced(syncResult);
      else callbacksRef.current.onResolved();
    };

    const interpretSubscription = (sub: Subscription | null, proUntil: string | null): ReturnState => {
      if (!sub || sub.status === 'cancelled' || sub.status === 'expired') {
        return { phase: 'sub_failed' };
      }
      if (sub.status === 'active') {
        return { phase: 'sub_active', proUntil };
      }
      if (sub.status === 'past_due') {
        return { phase: 'sub_past_due' };
      }
      return {
        phase: 'sub_pending',
        checkoutUrl: isSafeExternalUrl(sub.checkoutUrl) ? sub.checkoutUrl : null,
      };
    };

    const pollSubscription = async (attempt: number) => {
      if (cancelled) return;
      try {
        const res = await api<SubscriptionStateResponse>('/api/subscription/sync', { body: {} });
        if (cancelled) return;

        const sub = res.subscription;
        if (sub && sub.status === 'pending' && attempt + 1 < SUBSCRIPTION_MAX_TRIES) {
          schedule(() => void pollSubscription(attempt + 1));
          return;
        }
        finishSubscription(interpretSubscription(sub, res.proUntil), res);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status >= 400 && err.status < 500 && err.status !== 429) {
          finishSubscription({ phase: 'error', message: err.message });
          return;
        }
        if (attempt + 1 < SUBSCRIPTION_MAX_TRIES) {
          schedule(() => void pollSubscription(attempt + 1));
        } else {
          finishSubscription({ phase: 'error', message: (err as Error).message });
        }
      }
    };

    if (intentKind === 'checkout') {
      void pollCheckout(0);
    } else {
      void pollSubscription(0);
    }

    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [intentKind, intentId]);

  if (state.phase === 'polling') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 px-5 py-4 flex items-center gap-3.5"
      >
        <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold text-sm md:text-base text-slate-900 dark:text-slate-50">
            {intentKind === 'checkout' ? 'Confirming your payment…' : 'Confirming your auto-renew…'}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Checking with HitPay now. This usually takes just a few seconds.
          </p>
        </div>
      </div>
    );
  }

  if (state.phase === 'checkout_approved') {
    const until = formatBillingDate(state.proUntil);
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 px-5 py-4 flex items-start justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-sm md:text-base text-slate-900 dark:text-slate-50">
              {until ? `Pro is on until ${until}` : 'Pro is on!'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Your payment is confirmed and your Pro access is ready.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="p-1.5 -mr-1 -mt-0.5 rounded-lg text-slate-500 hover:bg-green-100/70 dark:hover:bg-green-900/40 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (state.phase === 'sub_active') {
    const until = formatBillingDate(state.proUntil);
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 px-5 py-4 flex items-start justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-sm md:text-base text-slate-900 dark:text-slate-50">
              Auto-renew is on
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {until ? `Pro is on until ${until}. You can turn off auto-renew any time on this page.` : 'You can turn off auto-renew any time on this page.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="p-1.5 -mr-1 -mt-0.5 rounded-lg text-slate-500 hover:bg-green-100/70 dark:hover:bg-green-900/40 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (state.phase === 'checkout_waiting') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 px-5 py-4 flex items-start justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
            We&rsquo;re still waiting for HitPay. This page updates by itself — you can close it, Pro starts as soon as the payment lands.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="p-1.5 -mr-1 -mt-0.5 rounded-lg text-slate-500 hover:bg-amber-100/70 dark:hover:bg-amber-900/40 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (state.phase === 'sub_pending') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 px-5 py-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-sm md:text-base text-slate-900 dark:text-slate-50">
              Finish setting up in HitPay
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              HitPay hasn&rsquo;t confirmed your auto-renew yet. Complete authorization in HitPay to start Pro.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {state.checkoutUrl && (
            <a
              href={state.checkoutUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 h-9 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 text-xs font-semibold transition-colors"
            >
              Open HitPay
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss message"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-amber-100/70 dark:hover:bg-amber-900/40 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'checkout_failed' || state.phase === 'sub_failed') {
    return (
      <div
        role="alert"
        className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-5 py-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-sm md:text-base text-slate-900 dark:text-slate-50">
              {state.phase === 'checkout_failed' ? "Payment wasn't completed" : "Auto-renew wasn't completed"}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              No charge went through. You can choose a plan again whenever you&rsquo;re ready.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button type="button" variant="secondary" size="sm" onClick={() => onTryAgain(intent)}>
            Try again
          </Button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss message"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-red-100/70 dark:hover:bg-red-900/40 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'sub_past_due') {
    return (
      <div
        role="alert"
        className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-5 py-4 flex items-start justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
            Your last renewal didn&rsquo;t go through. Update your payment in HitPay or pay once to keep Pro.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="p-1.5 -mr-1 -mt-0.5 rounded-lg text-slate-500 hover:bg-red-100/70 dark:hover:bg-red-900/40 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (state.phase === 'checkout_refunded') {
    return (
      <div
        role="status"
        className="rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-5 py-4 flex items-start justify-between gap-3"
      >
        <p className="text-sm text-slate-700 dark:text-slate-200">
          This payment was refunded.
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="p-1.5 -mr-1 -mt-0.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-5 py-4 flex items-start justify-between gap-3"
    >
      <div className="flex items-start gap-3 min-w-0">
        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
        <p className="text-sm text-red-700 dark:text-red-300 leading-relaxed">
          {state.message}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="p-1.5 -mr-1 -mt-0.5 rounded-lg text-slate-500 hover:bg-red-100/70 dark:hover:bg-red-900/40 transition-colors shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default CheckoutReturn;
