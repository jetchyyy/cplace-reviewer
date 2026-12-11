import { describe, expect, it } from 'vitest';
import { pickMatchRound } from './match';
import { seededRandom } from './random';

const pool = Array.from({ length: 12 }, (_, i) => ({ id: `t${i}` }));

function playRounds(rounds: number, avoid: Set<string> = new Set()) {
  const lastShown = new Map<string, number>();
  const picks: string[][] = [];
  for (let r = 0; r < rounds; r++) {
    const pick = pickMatchRound(pool, 6, seededRandom(`r${r}`), lastShown, avoid).map((p) => p.id);
    pick.forEach((id) => lastShown.set(id, r));
    picks.push(pick);
  }
  return picks;
}

describe('pickMatchRound', () => {
  it('never repeats a term in the next round while unseen terms remain', () => {
    const [a, b] = playRounds(2);
    expect(a.filter((id) => b.includes(id))).toEqual([]);
    expect(new Set([...a, ...b]).size).toBe(12);
  });

  it('keeps rotating through the whole pool round after round', () => {
    const picks = playRounds(6);
    for (let r = 1; r < picks.length; r++) {
      expect(picks[r].filter((id) => picks[r - 1].includes(id))).toEqual([]);
    }
  });

  it('does not let crossword words pin the same terms every round', () => {
    // 8 of 12 terms are in today's crossword: the old picker showed the same 4 every round.
    const avoid = new Set(pool.slice(0, 8).map((p) => p.id));
    const [a, b] = playRounds(2, avoid);
    expect(a.filter((id) => b.includes(id))).toEqual([]);
  });

  it('prefers non-crossword terms when everything else is equal', () => {
    const avoid = new Set(pool.slice(0, 6).map((p) => p.id));
    const [a] = playRounds(1, avoid);
    expect(a.every((id) => !avoid.has(id))).toBe(true);
  });

  it('returns the whole pool when it is smaller than a round', () => {
    expect(pickMatchRound(pool.slice(0, 4), 6, seededRandom('x'), new Map())).toHaveLength(4);
  });
});
