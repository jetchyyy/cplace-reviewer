import { shuffleWith } from './random';

/**
 * Picks the terms for one Match round.
 *
 * Rotates through the pool: terms never shown this session come first, then the ones shown
 * longest ago, so a new round never repeats the last one while unseen terms remain. Terms in
 * `avoid` (today's crossword words) are only used as a tiebreaker, so they never crowd out
 * the rotation.
 *
 * @param lastShown id -> round number it last appeared in (mutated by the caller after each pick)
 */
export function pickMatchRound<T extends { id: string }>(
  pool: T[],
  size: number,
  rng: () => number,
  lastShown: ReadonlyMap<string, number>,
  avoid: ReadonlySet<string> = new Set(),
): T[] {
  const shuffled = shuffleWith(rng, pool);
  const order = new Map(shuffled.map((item, i) => [item.id, i]));
  return [...shuffled]
    .sort((a, b) => {
      const seen = (lastShown.get(a.id) ?? -1) - (lastShown.get(b.id) ?? -1);
      if (seen !== 0) return seen;
      const av = Number(avoid.has(a.id)) - Number(avoid.has(b.id));
      if (av !== 0) return av;
      return order.get(a.id)! - order.get(b.id)!;
    })
    .slice(0, size);
}
