import { describe, it, expect } from 'vitest';
import { createDeck, drawCard } from './deck';
import { seededRandom } from './random';

const items = ['a', 'b', 'c', 'd'].map((id) => ({ id }));

describe('deck', () => {
  it('draws every item once before repeating', () => {
    const rng = seededRandom('d');
    let deck = createDeck(items, rng);
    const seen: string[] = [];
    for (let i = 0; i < items.length; i++) {
      const r = drawCard(deck, rng);
      seen.push(r.card!.id);
      deck = r.deck;
    }
    expect(new Set(seen).size).toBe(items.length);
    const again = drawCard(deck, rng);
    expect(items.map((x) => x.id)).toContain(again.card!.id);
  });
  it('returns null for an empty deck', () => {
    const rng = seededRandom('e');
    expect(drawCard(createDeck([], rng), rng).card).toBeNull();
  });
  it('is plain serialisable data', () => {
    const rng = seededRandom('s');
    const deck = createDeck(items, rng);
    expect(JSON.parse(JSON.stringify(deck))).toEqual(deck);
  });
});
