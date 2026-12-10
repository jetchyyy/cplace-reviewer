import { describe, expect, it } from 'vitest';
import {
  addDays,
  averageOrder,
  buildByPlanCsv,
  buildSeriesCsv,
  conversionRate,
  csvEscape,
  daysBetweenInclusive,
  formatBucketLabel,
  formatMethodName,
  formatPeso,
  formatPesoCompact,
  manilaToday,
  pickBucket,
  rangeFromPreset,
  sharePercent,
} from './revenueHelpers';

describe('formatPeso', () => {
  it('formats whole and fractional peso values cleanly', () => {
    expect(formatPeso(0)).toBe('₱0');
    expect(formatPeso(1499)).toBe('₱1,499');
    expect(formatPeso(1499.5)).toBe('₱1,499.50');
    expect(formatPeso(1499, { decimals: true })).toBe('₱1,499.00');
  });

  it('places minus sign before the peso symbol', () => {
    expect(formatPeso(-250)).toBe('-₱250');
    expect(formatPeso(-12.34)).toBe('-₱12.34');
  });

  it('formats compact axis labels', () => {
    expect(formatPesoCompact(0)).toBe('₱0');
    expect(formatPesoCompact(850)).toBe('₱850');
    expect(formatPesoCompact(1500)).toBe('₱1.5k');
    expect(formatPesoCompact(2_400_000)).toBe('₱2.4M');
    expect(formatPesoCompact(-1200)).toBe('-₱1.2k');
  });
});

describe('Manila dates and range presets', () => {
  it('computes today in Asia/Manila (UTC+8)', () => {
    // 2026-06-15T16:30:00Z is 2026-06-16 00:30 in Manila
    expect(manilaToday(Date.parse('2026-06-15T16:30:00Z'))).toBe('2026-06-16');
    // 2026-06-15T15:59:59Z is 2026-06-15 23:59 in Manila
    expect(manilaToday(Date.parse('2026-06-15T15:59:59Z'))).toBe('2026-06-15');
  });

  it('adds calendar days and counts inclusive spans accurately', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
    expect(daysBetweenInclusive('2026-06-01', '2026-06-01')).toBe(1);
    expect(daysBetweenInclusive('2026-06-01', '2026-06-30')).toBe(30);
  });

  it('picks day for <=45d, week for <=180d, else month', () => {
    expect(pickBucket('2026-06-01', '2026-06-30')).toBe('day');
    expect(pickBucket('2026-06-01', '2026-07-15')).toBe('day'); // 45 days
    expect(pickBucket('2026-06-01', '2026-07-16')).toBe('week'); // 46 days
    expect(pickBucket('2026-01-01', '2026-06-29')).toBe('week'); // 180 days
    expect(pickBucket('2026-01-01', '2026-06-30')).toBe('month'); // 181 days
  });

  it('resolves all presets relative to Manila today', () => {
    const now = Date.parse('2026-08-20T04:00:00Z'); // 2026-08-20 12:00 Manila
    expect(rangeFromPreset('7d', now)).toEqual({ from: '2026-08-14', to: '2026-08-20', bucket: 'day' });
    expect(rangeFromPreset('30d', now)).toEqual({ from: '2026-07-22', to: '2026-08-20', bucket: 'day' });
    expect(rangeFromPreset('month', now)).toEqual({ from: '2026-08-01', to: '2026-08-20', bucket: 'day' });
    expect(rangeFromPreset('90d', now)).toEqual({ from: '2026-05-23', to: '2026-08-20', bucket: 'week' });
    expect(rangeFromPreset('year', now)).toEqual({ from: '2026-01-01', to: '2026-08-20', bucket: 'month' });
    expect(rangeFromPreset('all', now)).toEqual({ from: '2023-08-21', to: '2026-08-20', bucket: 'month' });
  });
});

describe('conversionRate, averageOrder, sharePercent, labels', () => {
  it('returns em-dash when no checkouts were started', () => {
    expect(conversionRate(0, 0)).toBe('—');
    expect(conversionRate(3, 0)).toBe('—');
    expect(conversionRate(0, 5)).toBe('0%');
    expect(conversionRate(2, 3)).toBe('66.7%');
    expect(conversionRate(4, 8)).toBe('50%');
  });

  it('computes average order value or null', () => {
    expect(averageOrder(0, 0)).toBeNull();
    expect(averageOrder(1500, 3)).toBe(500);
    expect(averageOrder(1000, 3)).toBe(333.33);
  });

  it('computes share percentages', () => {
    expect(sharePercent(0, 0)).toBe('0%');
    expect(sharePercent(250, 1000)).toBe('25%');
    expect(sharePercent(1, 3)).toBe('33.3%');
  });

  it('maps payment method keys to friendly labels', () => {
    expect(formatMethodName('gcash')).toBe('GCash');
    expect(formatMethodName('card')).toBe('Credit/debit card');
    expect(formatMethodName('shopee_pay')).toBe('ShopeePay');
    expect(formatMethodName('qrph_netbank')).toBe('QR Ph');
    expect(formatMethodName('BPI Transfer')).toBe('BPI Transfer');
    expect(formatMethodName(null)).toBe('Other');
  });

  it('formats bucket labels cleanly across bucket sizes', () => {
    expect(formatBucketLabel('2026-08-05', 'day')).toContain('Aug');
    expect(formatBucketLabel('2026-08-05', 'week')).toMatch(/^Wk /);
    expect(formatBucketLabel('2026-08-01', 'month')).toContain('2026');
  });
});

describe('CSV builders', () => {
  it('escapes commas, quotes, and newlines', () => {
    expect(csvEscape('plain')).toBe('plain');
    expect(csvEscape('a, b')).toBe('"a, b"');
    expect(csvEscape('say "hi"')).toBe('"say ""hi"""');
    expect(csvEscape('line1\nline2')).toBe('"line1\nline2"');
    expect(csvEscape(null)).toBe('');
  });

  it('builds series CSV with computed net column', () => {
    const csv = buildSeriesCsv(
      [
        { bucket: '2026-08-01', grossPhp: 1000, refundsPhp: 100, feesPhp: 25.5, count: 4 },
        { bucket: '2026-08-02', grossPhp: 500, refundsPhp: 0, feesPhp: 0, count: 2 },
      ],
      'day',
    );
    expect(csv).toBe(
      [
        'Bucket (day),Payments,Gross (PHP),Refunds (PHP),Fees (PHP),Net (PHP)',
        '2026-08-01,4,1000,100,25.5,874.5',
        '2026-08-02,2,500,0,0,500',
      ].join('\r\n'),
    );
  });

  it('builds by-plan CSV with shares and quoted names', () => {
    const csv = buildByPlanCsv([
      { planId: 'monthly', planName: 'Pro Monthly', count: 3, grossPhp: 750 },
      { planId: 'season', planName: 'Season, 6mo', count: 1, grossPhp: 250 },
    ]);
    expect(csv).toBe(
      [
        'Plan ID,Plan,Payments,Gross (PHP),Share (%)',
        'monthly,Pro Monthly,3,750,75%',
        'season,"Season, 6mo",1,250,25%',
      ].join('\r\n'),
    );
  });
});
