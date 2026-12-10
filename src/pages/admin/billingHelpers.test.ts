import { describe, expect, it } from 'vitest';
import type { Plan } from '../../shared/billing';
import { diffPlanPatch, fitDimensions, planToDraft } from './billingHelpers';

const PAID_PLAN: Plan = {
  id: 'season',
  name: 'Pro Season Pass',
  kind: 'paid',
  pricePhp: 699,
  comparePhp: 999,
  durationDays: 180,
  periodLabel: 'one payment, 6 months',
  tagline: 'Best value: covers a full review season.',
  features: ['Everything in Pro Monthly', 'Pay once, no auto-renewal'],
  highlight: true,
  active: true,
  sort: 30,
  autoRenew: false,
};

const CUSTOM_PLAN: Plan = {
  id: 'schools',
  name: 'Schools & Councils',
  kind: 'custom',
  pricePhp: null,
  comparePhp: null,
  durationDays: null,
  periodLabel: 'custom pricing',
  tagline: 'For BSA schools and review centers.',
  features: ['Bulk pricing per seat'],
  highlight: false,
  active: true,
  sort: 40,
  autoRenew: false,
};

describe('fitDimensions', () => {
  it('keeps images already within bounds at their original size', () => {
    expect(fitDimensions(400, 300, 600)).toEqual({ width: 400, height: 300 });
  });

  it('downscales oversized images preserving aspect ratio', () => {
    expect(fitDimensions(1200, 800, 600)).toEqual({ width: 600, height: 400 });
    expect(fitDimensions(900, 1800, 600)).toEqual({ width: 300, height: 600 });
  });
});

describe('diffPlanPatch', () => {
  it('returns an empty patch when nothing changed', () => {
    const draft = planToDraft(PAID_PLAN);
    expect(diffPlanPatch(PAID_PLAN, draft)).toEqual({ patch: {}, error: null });
  });

  it('sends only changed fields', () => {
    const draft = {
      ...planToDraft(PAID_PLAN),
      pricePhp: '599',
      comparePhp: '',
      featuresText: 'Everything in Pro Monthly\n  New perk  \n\nPay once, no auto-renewal',
      highlight: false,
    };
    expect(diffPlanPatch(PAID_PLAN, draft)).toEqual({
      patch: {
        pricePhp: 599,
        comparePhp: null,
        features: ['Everything in Pro Monthly', 'New perk', 'Pay once, no auto-renewal'],
        highlight: false,
      },
      error: null,
    });
  });

  it('requires price and duration on paid plans', () => {
    const missingPrice = { ...planToDraft(PAID_PLAN), pricePhp: '' };
    expect(diffPlanPatch(PAID_PLAN, missingPrice).error).toMatch(/price/i);

    const missingDays = { ...planToDraft(PAID_PLAN), durationDays: '' };
    expect(diffPlanPatch(PAID_PLAN, missingDays).error).toMatch(/duration/i);
  });

  it('never emits price or duration fields for custom plans', () => {
    const draft = { ...planToDraft(CUSTOM_PLAN), name: 'Schools & JPIA', pricePhp: '500', durationDays: '30' };
    expect(diffPlanPatch(CUSTOM_PLAN, draft)).toEqual({
      patch: { name: 'Schools & JPIA' },
      error: null,
    });
  });
});
