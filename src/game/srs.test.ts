import { describe, it, expect } from 'vitest';
import { reviewCard, dueCardIds, loadSrs, addDays, BOX_INTERVAL_DAYS } from './srs';

describe('reviewCard', () => {
  it('moves a new card to box 2, due tomorrow, when got right', () => {
    expect(reviewCard({}, 'c1', true, '2026-11-28').c1).toEqual({ box: 2, due: '2026-11-29' });
  });
  it('keeps box 5 at box 5, due in 14 days', () => {
    const s = reviewCard({ c1: { box: 5, due: '2026-11-28' } }, 'c1', true, '2026-11-28');
    expect(s.c1).toEqual({ box: 5, due: '2026-12-12' });
  });
  it('sends any card back to box 1, due today, when not yet known', () => {
    const s = reviewCard({ c1: { box: 4, due: '2026-11-28' } }, 'c1', false, '2026-11-28');
    expect(s.c1).toEqual({ box: 1, due: '2026-11-28' });
  });
  it('uses the spec intervals', () => {
    expect(BOX_INTERVAL_DAYS).toEqual([0, 1, 3, 7, 14]);
  });
});

describe('addDays', () => {
  it('rolls over months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-02-27', 3)).toBe('2026-03-02');
  });
});

describe('dueCardIds', () => {
  const state = {
    overdue: { box: 2 as const, due: '2026-11-20' },
    today: { box: 3 as const, due: '2026-11-28' },
    later: { box: 2 as const, due: '2026-11-29' },
  };
  it('includes unseen and due cards, overdue first, excludes future ones', () => {
    expect(dueCardIds(['new', 'later', 'today', 'overdue'], state, '2026-11-28')).toEqual(['overdue', 'today', 'new']);
  });
});

describe('loadSrs', () => {
  it('returns {} for garbage and drops invalid entries', () => {
    expect(loadSrs({ getItem: () => 'nope' })).toEqual({});
    expect(loadSrs({ getItem: () => '{"a":{"box":9,"due":"x"},"b":{"box":2,"due":"2026-11-28"}}' })).toEqual({ b: { box: 2, due: '2026-11-28' } });
    expect(loadSrs({ getItem: () => { throw new Error(); } })).toEqual({});
  });
});
