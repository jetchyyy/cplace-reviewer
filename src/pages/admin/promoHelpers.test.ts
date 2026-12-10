import { describe, expect, it } from 'vitest';
import { PROMO_CODE_RE, type Plan, type PromoCode } from '../../shared/billing';
import {
  buildCreatePromoPayload,
  buildEditPromoPayload,
  computePromoDiscount,
  emptyPromoDraft,
  formatPromoDiscount,
  formatPromoPlans,
  formatPromoWindow,
  generatePromoCode,
  getPromoStatus,
  isoToLocalInput,
  localInputToIso,
  matchesPromoFilter,
  previewPromoPlans,
  promoToDraft,
} from './promoHelpers';

const FREE_PLAN: Plan = {
  id: 'free',
  name: 'Free',
  kind: 'free',
  pricePhp: 0,
  comparePhp: null,
  durationDays: null,
  periodLabel: 'forever',
  tagline: null,
  features: [],
  highlight: false,
  active: true,
  sort: 10,
  autoRenew: false,
};

const MONTHLY_PLAN: Plan = {
  id: 'monthly',
  name: 'Pro Monthly',
  kind: 'paid',
  pricePhp: 199,
  comparePhp: null,
  durationDays: 30,
  periodLabel: 'per 30 days',
  tagline: null,
  features: [],
  highlight: false,
  active: true,
  sort: 20,
  autoRenew: false,
};

const SEASON_PLAN: Plan = {
  id: 'season',
  name: 'Season Pass',
  kind: 'paid',
  pricePhp: 699,
  comparePhp: 999,
  durationDays: 180,
  periodLabel: '6 months',
  tagline: null,
  features: [],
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
  periodLabel: 'custom',
  tagline: null,
  features: [],
  highlight: false,
  active: true,
  sort: 40,
  autoRenew: false,
};

const ALL_PLANS: Plan[] = [FREE_PLAN, MONTHLY_PLAN, SEASON_PLAN, CUSTOM_PLAN];

const BASE_PROMO: PromoCode = {
  id: 1,
  code: 'LAUNCH20',
  kind: 'percent',
  value: 20,
  planIds: null,
  maxUses: 100,
  perUserLimit: 1,
  startsAt: null,
  endsAt: null,
  active: true,
  note: 'Launch promo',
  banner: 'both',
  bannerText: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  uses: 10,
  approvedUses: 8,
  discountGivenPhp: 1120,
};

describe('getPromoStatus', () => {
  const now = Date.parse('2026-12-10T12:00:00.000Z');

  it('returns active when enabled, within window, and under cap', () => {
    expect(getPromoStatus(BASE_PROMO, now)).toBe('active');
    expect(
      getPromoStatus(
        {
          ...BASE_PROMO,
          startsAt: '2026-12-10T12:00:00.000Z',
          endsAt: '2026-12-11T00:00:00.000Z',
        },
        now,
      ),
    ).toBe('active');
  });

  it('returns off when active is false regardless of dates or uses', () => {
    expect(
      getPromoStatus(
        {
          ...BASE_PROMO,
          active: false,
          endsAt: '2026-12-01T00:00:00.000Z',
          uses: 100,
        },
        now,
      ),
    ).toBe('off');
  });

  it('returns scheduled when startsAt is in the future', () => {
    expect(
      getPromoStatus(
        { ...BASE_PROMO, startsAt: '2026-12-15T00:00:00.000Z' },
        now,
      ),
    ).toBe('scheduled');
  });

  it('returns expired when endsAt is at or before now', () => {
    expect(
      getPromoStatus(
        { ...BASE_PROMO, endsAt: '2026-12-10T12:00:00.000Z' },
        now,
      ),
    ).toBe('expired');
    expect(
      getPromoStatus(
        { ...BASE_PROMO, endsAt: '2026-12-09T23:59:59.000Z' },
        now,
      ),
    ).toBe('expired');
  });

  it('returns used_up when uses reaches or exceeds maxUses', () => {
    expect(getPromoStatus({ ...BASE_PROMO, uses: 100, maxUses: 100 }, now)).toBe('used_up');
    expect(getPromoStatus({ ...BASE_PROMO, uses: 101, maxUses: 100 }, now)).toBe('used_up');
  });

  it('never marks unlimited codes as used_up', () => {
    expect(getPromoStatus({ ...BASE_PROMO, uses: 5000, maxUses: null }, now)).toBe('active');
  });
});

describe('matchesPromoFilter', () => {
  it('routes statuses into the right filter tabs', () => {
    expect(matchesPromoFilter('active', 'all')).toBe(true);
    expect(matchesPromoFilter('scheduled', 'all')).toBe(true);
    expect(matchesPromoFilter('expired', 'all')).toBe(true);
    expect(matchesPromoFilter('used_up', 'all')).toBe(true);
    expect(matchesPromoFilter('off', 'all')).toBe(true);

    expect(matchesPromoFilter('active', 'active')).toBe(true);
    expect(matchesPromoFilter('scheduled', 'active')).toBe(false);
    expect(matchesPromoFilter('expired', 'active')).toBe(false);

    expect(matchesPromoFilter('expired', 'ended')).toBe(true);
    expect(matchesPromoFilter('used_up', 'ended')).toBe(true);
    expect(matchesPromoFilter('active', 'ended')).toBe(false);
    expect(matchesPromoFilter('off', 'ended')).toBe(false);

    expect(matchesPromoFilter('off', 'off')).toBe(true);
    expect(matchesPromoFilter('active', 'off')).toBe(false);
  });
});

describe('computePromoDiscount & previewPromoPlans', () => {
  it('matches Postgres round() math for percentages', () => {
    // 699 * 20% = 139.8 -> rounds to 140 -> 559
    expect(computePromoDiscount(699, 'percent', 20)).toEqual({
      originalPhp: 699,
      discountPhp: 140,
      finalPhp: 559,
    });
    expect(computePromoDiscount(699, 'percent', 100)).toEqual({
      originalPhp: 699,
      discountPhp: 699,
      finalPhp: 0,
    });
  });

  it('clamps fixed discounts at the plan price', () => {
    expect(computePromoDiscount(699, 'fixed', 100)).toEqual({
      originalPhp: 699,
      discountPhp: 100,
      finalPhp: 599,
    });
    expect(computePromoDiscount(199, 'fixed', 500)).toEqual({
      originalPhp: 199,
      discountPhp: 199,
      finalPhp: 0,
    });
  });

  it('previews only paid plans and respects selected planIds', () => {
    const allPaid = previewPromoPlans(ALL_PLANS, null, 'percent', 20);
    expect(allPaid.map((p) => `${p.planName}: ${p.originalPhp}->${p.finalPhp}`)).toEqual([
      'Pro Monthly: 199->159',
      'Season Pass: 699->559',
    ]);

    const onlySeason = previewPromoPlans(ALL_PLANS, ['season'], 'fixed', 150);
    expect(onlySeason).toEqual([
      { planId: 'season', planName: 'Season Pass', originalPhp: 699, discountPhp: 150, finalPhp: 549 },
    ]);
  });
});

describe('generatePromoCode', () => {
  it('generates readable codes matching PROMO_CODE_RE without confusing characters', () => {
    for (let i = 0; i < 25; i++) {
      const code = generatePromoCode();
      expect(PROMO_CODE_RE.test(code)).toBe(true);
      expect(code).toMatch(/^CPA-[A-Z0-9]{4}$/);
      expect(code.slice(4)).not.toMatch(/[0O1IL]/);
    }
  });

  it('supports deterministic RNG and custom prefix', () => {
    const seq = [0, 0.25, 0.5, 0.99];
    let i = 0;
    const code = generatePromoCode('jpia', () => seq[i++]);
    expect(code).toMatch(/^JPIA-[A-Z0-9]{4}$/);
    expect(PROMO_CODE_RE.test(code)).toBe(true);
  });
});

describe('formatting helpers', () => {
  it('formats discounts and plans cleanly', () => {
    expect(formatPromoDiscount('percent', 20)).toBe('20% off');
    expect(formatPromoDiscount('fixed', 1000)).toBe('₱1,000 off');
    expect(formatPromoPlans(null, ALL_PLANS)).toBe('All paid plans');
    expect(formatPromoPlans(['season'], ALL_PLANS)).toBe('Season Pass');
    expect(formatPromoPlans(['monthly', 'legacy-id'], ALL_PLANS)).toBe('Pro Monthly, legacy-id');
  });

  it('formats date windows for all combinations', () => {
    const fmt = (iso: string) => iso.slice(0, 10);
    expect(formatPromoWindow(null, null, fmt)).toBe('No end date');
    expect(formatPromoWindow('2026-12-01T00:00:00Z', null, fmt)).toBe('Starts 2026-12-01 · No end date');
    expect(formatPromoWindow(null, '2026-12-31T00:00:00Z', fmt)).toBe('Ends 2026-12-31');
    expect(formatPromoWindow('2026-12-01T00:00:00Z', '2026-12-31T00:00:00Z', fmt)).toBe('2026-12-01 → 2026-12-31');
  });

  it('round-trips local datetime inputs', () => {
    const local = '2026-12-25T09:30';
    const iso = localInputToIso(local);
    expect(iso).not.toBeNull();
    expect(isoToLocalInput(iso)).toBe(local);
    expect(isoToLocalInput(null)).toBe('');
    expect(localInputToIso('')).toBeNull();
  });
});

describe('buildCreatePromoPayload & buildEditPromoPayload', () => {
  it('builds a valid create payload and uppercases code', () => {
    const draft = {
      ...emptyPromoDraft(),
      code: ' launch-50 ',
      kind: 'percent' as const,
      value: '50',
      maxUses: '25',
      perUserLimit: '2',
      note: '  Early birds  ',
    };
    expect(buildCreatePromoPayload(draft)).toEqual({
      payload: {
        code: 'LAUNCH-50',
        kind: 'percent',
        value: 50,
        planIds: null,
        maxUses: 25,
        perUserLimit: 2,
        startsAt: null,
        endsAt: null,
        active: true,
        note: 'Early birds',
        banner: null,
        bannerText: null,
      },
      error: null,
    });
  });

  it('validates code, value ranges, plan selection, and date order', () => {
    expect(buildCreatePromoPayload({ ...emptyPromoDraft(), code: 'AB', value: '10' }).error).toMatch(/3 to 30/i);
    expect(buildCreatePromoPayload({ ...emptyPromoDraft(), code: 'BAD CODE', value: '10' }).error).toMatch(/3 to 30/i);

    expect(
      buildCreatePromoPayload({ ...emptyPromoDraft(), code: 'CPA10', kind: 'percent', value: '101' }).error,
    ).toMatch(/1 to 100/i);

    expect(
      buildCreatePromoPayload({ ...emptyPromoDraft(), code: 'CPA10', kind: 'fixed', value: '0' }).error,
    ).toMatch(/1 to 1,000,000/i);

    expect(
      buildCreatePromoPayload({
        ...emptyPromoDraft(),
        code: 'CPA10',
        value: '10',
        allPlans: false,
        planIds: [],
      }).error,
    ).toMatch(/paid plan/i);

    expect(
      buildCreatePromoPayload({
        ...emptyPromoDraft(),
        code: 'CPA10',
        value: '10',
        startsAt: '2026-12-20T10:00',
        endsAt: '2026-12-19T10:00',
      }).error,
    ).toMatch(/after the start date/i);
  });

  it('omits code on edit payload and defaults blank perUserLimit to 1', () => {
    const draft = {
      ...promoToDraft(BASE_PROMO),
      kind: 'fixed' as const,
      value: '150',
      allPlans: false,
      planIds: ['season'],
      maxUses: '',
      perUserLimit: '',
    };
    const res = buildEditPromoPayload(draft);
    expect(res.error).toBeNull();
    expect(res.payload).toEqual({
      kind: 'fixed',
      value: 150,
      planIds: ['season'],
      maxUses: null,
      perUserLimit: 1,
      startsAt: null,
      endsAt: null,
      active: true,
      note: 'Launch promo',
      banner: 'both',
      bannerText: null,
    });
    expect(res.payload && 'code' in res.payload).toBe(false);
  });
});
