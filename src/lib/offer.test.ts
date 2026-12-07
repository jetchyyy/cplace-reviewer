import { expect, test } from 'vitest';
import { offerHeadline, timeLeft } from './offer';

test('countdown drops leading zero units and ends', () => {
  const end = '2026-12-10T00:00:00Z';
  const before = (s: number) => Date.parse(end) - s * 1000;
  expect(timeLeft(end, before(2 * 86400 + 5))).toBe('2d 0h 0m 5s');
  expect(timeLeft(end, before(36797))).toBe('10h 13m 17s');
  expect(timeLeft(end, before(9))).toBe('9s');
  expect(timeLeft(end, before(0))).toBeNull();
});

test('headline uses the admin text, then the plan price, then the discount', () => {
  const plan = { id: 'season', name: 'Season Pass', originalPhp: 649, finalPhp: 499 };
  expect(offerHeadline({ text: 'Launch week', plan, kind: 'fixed', value: 150 })).toBe('Launch week');
  expect(offerHeadline({ text: null, plan, kind: 'fixed', value: 150 })).toBe('Season Pass for ₱499');
  expect(offerHeadline({ text: null, plan: null, kind: 'percent', value: 20 })).toBe('20% off Pro');
});
