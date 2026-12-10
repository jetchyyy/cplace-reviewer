import { formatPhp } from '../../lib/plan';
import type { CheckoutInfo, Payment, Plan, Subscription, SubscriptionStatus } from '../../shared/billing';

const dateFmt = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

const PAYMENT_TYPE_LABELS: Record<string, string> = {
  gcash: 'GCash',
  card: 'Card',
  credit_card: 'Card',
  debit_card: 'Card',
  maya: 'Maya',
  paymaya: 'Maya',
  qrph: 'QR Ph',
  qr_ph: 'QR Ph',
  qrph_netbank: 'QR Ph',
  shopee_pay: 'ShopeePay',
  shopeepay: 'ShopeePay',
  grabpay: 'GrabPay',
  grab_pay: 'GrabPay',
  billease: 'BillEase',
  instapay: 'InstaPay',
  pesonet: 'PESONet',
  bank_transfer: 'Bank transfer',
  google_pay: 'Google Pay',
  googlepay: 'Google Pay',
  apple_pay: 'Apple Pay',
  applepay: 'Apple Pay',
};

/** Formats an ISO timestamp into a short Philippine date (e.g. "Dec 10, 2026"), or null if invalid. */
export function formatBillingDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  return dateFmt.format(new Date(ms));
}

/** Turns a HitPay payment_type code (e.g. "gcash", "qrph_netbank") into a clean display label. */
export function formatPaymentType(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;
  const known = PAYMENT_TYPE_LABELS[cleaned];
  if (known) return known;
  return cleaned
    .split(/[_-\s]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

/** Parses a positive integer query param (such as ?checkout=42 or ?subscription=7). */
export function parsePositiveIntParam(raw: string | null | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** Guards external checkout links before rendering them in hrefs. */
export function isSafeExternalUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/** True when the checkout modal should offer the opt-in monthly auto-renew toggle. */
export function canOfferAutoRenew(checkout: CheckoutInfo, plan: Pick<Plan, 'autoRenew'> | null): boolean {
  return Boolean(checkout.online && checkout.autoRenew && plan?.autoRenew);
}

/** True when the user has a subscription that should be shown as an active management card. */
export function isLiveSubscription(sub: Subscription | null): sub is Subscription {
  return sub !== null && (sub.status === 'pending' || sub.status === 'active' || sub.status === 'past_due');
}

export interface BadgeSpec {
  text: string;
  cls: string;
}

/** Status badge for a user's payment history row. */
export function paymentStatusBadge(p: Pick<Payment, 'status' | 'provider' | 'daysGranted' | 'amountPhp' | 'refundedPhp'>): BadgeSpec {
  if (p.status === 'approved') {
    const days = p.daysGranted ? `, +${p.daysGranted} ${p.daysGranted === 1 ? 'day' : 'days'}` : '';
    return {
      text: `Approved${days}`,
      cls: 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400',
    };
  }
  if (p.status === 'rejected') {
    return {
      text: 'Rejected',
      cls: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400',
    };
  }
  if (p.status === 'expired') {
    return {
      text: 'Not completed',
      cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    };
  }
  if (p.status === 'refunded') {
    const amt = p.refundedPhp > 0 ? p.refundedPhp : p.amountPhp;
    return {
      text: `Refunded ${formatPhp(amt)}`,
      cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    };
  }
  return {
    text: p.provider === 'hitpay' ? 'Waiting for payment' : 'Waiting for review',
    cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
  };
}

/** Partial refund pill text for an approved payment that was partially refunded. */
export function partialRefundLabel(p: Pick<Payment, 'status' | 'refundedPhp'>): string | null {
  if (p.status === 'approved' && p.refundedPhp > 0) {
    return `${formatPhp(p.refundedPhp)} refunded`;
  }
  return null;
}

/** Provider-aware source labels shown on a payment history row. */
export function paymentProviderLabels(
  p: Pick<Payment, 'provider' | 'subscriptionId' | 'paymentType' | 'methodLabel'>,
): string[] {
  if (p.subscriptionId !== null) {
    const type = formatPaymentType(p.paymentType);
    return type ? ['Auto-renew', type] : ['Auto-renew'];
  }
  if (p.provider === 'hitpay') {
    const type = formatPaymentType(p.paymentType);
    return type ? ['Paid online', type] : ['Paid online'];
  }
  return p.methodLabel ? [p.methodLabel] : [];
}

/** True when a pending HitPay checkout has a valid link the user can still finish paying on. */
export function canFinishPayment(p: Pick<Payment, 'provider' | 'status' | 'checkoutUrl'>): p is Pick<Payment, 'provider' | 'status'> & { checkoutUrl: string } {
  return p.provider === 'hitpay' && p.status === 'pending' && isSafeExternalUrl(p.checkoutUrl);
}

/** Status badge for the subscription management card. */
export function subscriptionStatusBadge(status: SubscriptionStatus): BadgeSpec {
  switch (status) {
    case 'active':
      return {
        text: 'Active',
        cls: 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400',
      };
    case 'pending':
      return {
        text: 'Pending setup',
        cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
      };
    case 'past_due':
      return {
        text: 'Payment needed',
        cls: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400',
      };
    case 'cancelled':
      return {
        text: 'Cancelled',
        cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
      };
    case 'expired':
      return {
        text: 'Expired',
        cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
      };
  }
}
