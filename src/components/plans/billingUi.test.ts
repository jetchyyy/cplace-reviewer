import { describe, expect, it } from 'vitest';
import {
  canFinishPayment,
  canOfferAutoRenew,
  formatBillingDate,
  formatPaymentType,
  isLiveSubscription,
  isSafeExternalUrl,
  parsePositiveIntParam,
  partialRefundLabel,
  paymentProviderLabels,
  paymentStatusBadge,
  subscriptionStatusBadge,
} from './billingUi';
import type { Subscription } from '../../shared/billing';

const baseSub: Subscription = {
  id: 1,
  planId: 'monthly',
  planName: 'Monthly Pro',
  status: 'active',
  amountPhp: 299,
  creditDays: 31,
  chargesCredited: 1,
  createdAt: '2026-12-01T00:00:00Z',
  activatedAt: '2026-12-01T00:01:00Z',
  lastChargeAt: '2026-12-01T00:01:00Z',
  cancelledAt: null,
  nextChargeAt: '2027-01-01T00:01:00Z',
  checkoutUrl: null,
};

describe('formatPaymentType', () => {
  it('maps known HitPay payment types', () => {
    expect(formatPaymentType('gcash')).toBe('GCash');
    expect(formatPaymentType('CARD')).toBe('Card');
    expect(formatPaymentType('qrph_netbank')).toBe('QR Ph');
    expect(formatPaymentType('paymaya')).toBe('Maya');
    expect(formatPaymentType('shopee_pay')).toBe('ShopeePay');
  });

  it('title-cases unknown payment types and ignores empty strings', () => {
    expect(formatPaymentType('custom_wallet')).toBe('Custom Wallet');
    expect(formatPaymentType('')).toBeNull();
    expect(formatPaymentType(null)).toBeNull();
  });
});

describe('formatBillingDate', () => {
  it('formats valid ISO strings and rejects invalid values', () => {
    expect(formatBillingDate('2026-12-10T04:00:00Z')).toMatch(/Dec 10, 2026/);
    expect(formatBillingDate(null)).toBeNull();
    expect(formatBillingDate('not-a-date')).toBeNull();
  });
});

describe('parsePositiveIntParam', () => {
  it('accepts positive integer strings only', () => {
    expect(parsePositiveIntParam('42')).toBe(42);
    expect(parsePositiveIntParam('0')).toBeNull();
    expect(parsePositiveIntParam('-5')).toBeNull();
    expect(parsePositiveIntParam('42abc')).toBeNull();
    expect(parsePositiveIntParam(null)).toBeNull();
  });
});

describe('isSafeExternalUrl', () => {
  it('allows https/http and blocks javascript: or invalid URLs', () => {
    expect(isSafeExternalUrl('https://pay.hit-pay.com/abc')).toBe(true);
    expect(isSafeExternalUrl('http://localhost:8787/test')).toBe(true);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('/relative')).toBe(false);
    expect(isSafeExternalUrl(null)).toBe(false);
  });
});

describe('canOfferAutoRenew', () => {
  it('requires online mode, autoRenew enabled, and an eligible plan', () => {
    expect(canOfferAutoRenew({ mode: 'automated', online: true, autoRenew: true }, { autoRenew: true })).toBe(true);
    expect(canOfferAutoRenew({ mode: 'automated', online: true, autoRenew: false }, { autoRenew: true })).toBe(false);
    expect(canOfferAutoRenew({ mode: 'automated', online: true, autoRenew: true }, { autoRenew: false })).toBe(false);
    expect(canOfferAutoRenew({ mode: 'manual', online: false, autoRenew: true }, { autoRenew: true })).toBe(false);
    expect(canOfferAutoRenew({ mode: 'automated', online: true, autoRenew: true }, null)).toBe(false);
  });
});

describe('paymentStatusBadge & partialRefundLabel', () => {
  it('handles all payment statuses including expired, refunded, and pending hitpay/manual', () => {
    expect(paymentStatusBadge({ status: 'approved', provider: 'hitpay', daysGranted: 30, amountPhp: 299, refundedPhp: 0 }).text).toBe('Approved, +30 days');
    expect(paymentStatusBadge({ status: 'expired', provider: 'hitpay', daysGranted: null, amountPhp: 299, refundedPhp: 0 }).text).toBe('Not completed');
    expect(paymentStatusBadge({ status: 'refunded', provider: 'hitpay', daysGranted: 30, amountPhp: 299, refundedPhp: 299 }).text).toBe('Refunded ₱299');
    expect(paymentStatusBadge({ status: 'refunded', provider: 'hitpay', daysGranted: 30, amountPhp: 299, refundedPhp: 0 }).text).toBe('Refunded ₱299');
    expect(paymentStatusBadge({ status: 'pending', provider: 'hitpay', daysGranted: null, amountPhp: 299, refundedPhp: 0 }).text).toBe('Waiting for payment');
    expect(paymentStatusBadge({ status: 'pending', provider: 'manual', daysGranted: null, amountPhp: 299, refundedPhp: 0 }).text).toBe('Waiting for review');
    expect(paymentStatusBadge({ status: 'rejected', provider: 'manual', daysGranted: null, amountPhp: 299, refundedPhp: 0 }).text).toBe('Rejected');
  });

  it('shows partial refund label only on approved payments with refundedPhp > 0', () => {
    expect(partialRefundLabel({ status: 'approved', refundedPhp: 100 })).toBe('₱100 refunded');
    expect(partialRefundLabel({ status: 'approved', refundedPhp: 0 })).toBeNull();
    expect(partialRefundLabel({ status: 'refunded', refundedPhp: 299 })).toBeNull();
  });
});

describe('paymentProviderLabels & canFinishPayment', () => {
  it('labels HitPay, auto-renew, and manual payments accurately', () => {
    expect(paymentProviderLabels({ provider: 'hitpay', subscriptionId: null, paymentType: 'gcash', methodLabel: null })).toEqual(['Paid online', 'GCash']);
    expect(paymentProviderLabels({ provider: 'hitpay', subscriptionId: null, paymentType: null, methodLabel: null })).toEqual(['Paid online']);
    expect(paymentProviderLabels({ provider: 'hitpay', subscriptionId: 12, paymentType: 'card', methodLabel: null })).toEqual(['Auto-renew', 'Card']);
    expect(paymentProviderLabels({ provider: 'hitpay', subscriptionId: 12, paymentType: null, methodLabel: null })).toEqual(['Auto-renew']);
    expect(paymentProviderLabels({ provider: 'manual', subscriptionId: null, paymentType: null, methodLabel: 'GCash' })).toEqual(['GCash']);
    expect(paymentProviderLabels({ provider: 'manual', subscriptionId: null, paymentType: null, methodLabel: null })).toEqual([]);
  });

  it('only allows finishing pending hitpay payments with safe URLs', () => {
    expect(canFinishPayment({ provider: 'hitpay', status: 'pending', checkoutUrl: 'https://pay.hit-pay.com/1' })).toBe(true);
    expect(canFinishPayment({ provider: 'hitpay', status: 'expired', checkoutUrl: 'https://pay.hit-pay.com/1' })).toBe(false);
    expect(canFinishPayment({ provider: 'manual', status: 'pending', checkoutUrl: 'https://pay.hit-pay.com/1' })).toBe(false);
    expect(canFinishPayment({ provider: 'hitpay', status: 'pending', checkoutUrl: null })).toBe(false);
  });
});

describe('subscription helpers', () => {
  it('detects live subscriptions and maps statuses', () => {
    expect(isLiveSubscription({ ...baseSub, status: 'active' })).toBe(true);
    expect(isLiveSubscription({ ...baseSub, status: 'pending' })).toBe(true);
    expect(isLiveSubscription({ ...baseSub, status: 'past_due' })).toBe(true);
    expect(isLiveSubscription({ ...baseSub, status: 'cancelled' })).toBe(false);
    expect(isLiveSubscription({ ...baseSub, status: 'expired' })).toBe(false);
    expect(isLiveSubscription(null)).toBe(false);

    expect(subscriptionStatusBadge('active').text).toBe('Active');
    expect(subscriptionStatusBadge('pending').text).toBe('Pending setup');
    expect(subscriptionStatusBadge('past_due').text).toBe('Payment needed');
    expect(subscriptionStatusBadge('cancelled').text).toBe('Cancelled');
  });
});
