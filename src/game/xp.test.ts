import { describe, it, expect } from 'vitest';
import { xpForAnswer, rankForXp, crosswordReward, RANKS } from './xp';

describe('xpForAnswer', () => {
  it('gives 10 for theory and 15 for problem on the first answer', () => {
    expect(xpForAnswer('theory', 1)).toBe(10);
    expect(xpForAnswer('problem', 1)).toBe(15);
  });
  it('adds +2 per consecutive correct answer', () => {
    expect(xpForAnswer('theory', 3)).toBe(14);
  });
  it('caps the combo bonus at +10', () => {
    expect(xpForAnswer('theory', 20)).toBe(20);
  });
});

describe('rankForXp', () => {
  it('has the six ranks with exact thresholds', () => {
    expect(RANKS.map((r) => [r.id, r.name, r.minXp])).toEqual([
      ['reviewee', 'Reviewee', 0],
      ['staff', 'Audit Staff', 500],
      ['senior', 'Senior Associate', 1500],
      ['manager', 'Manager', 3500],
      ['partner', 'Partner', 7000],
      ['cpa', 'Board-Ready CPA', 12000],
    ]);
  });
  it('starts at Reviewee', () => {
    expect(rankForXp(0).rank.id).toBe('reviewee');
  });
  it('points to the next rank before a threshold', () => {
    expect(rankForXp(499).next?.id).toBe('staff');
  });
  it('promotes exactly at the threshold', () => {
    expect(rankForXp(500).rank.id).toBe('staff');
  });
  it('reports half-way progress', () => {
    expect(rankForXp(1000).progress).toBeCloseTo(0.5);
  });
  it('has no next rank and full progress at the top', () => {
    const r = rankForXp(12000);
    expect(r.next).toBeNull();
    expect(r.progress).toBe(1);
  });
});

describe('crosswordReward', () => {
  it('awards full 60 XP regardless of hints used', () => {
    expect(crosswordReward(0)).toBe(60);
    expect(crosswordReward(2)).toBe(60);
    expect(crosswordReward(7)).toBe(60);
  });
});
