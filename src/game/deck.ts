import { shuffleWith } from './random';

/** A shuffled draw pile that never repeats a card until every card has been drawn. Plain JSON data. */
export interface Deck<T extends { id: string }> {
  items: T[];
  queue: string[];
}

export function createDeck<T extends { id: string }>(items: T[], rng: () => number): Deck<T> {
  return { items, queue: shuffleWith(rng, items.map((i) => i.id)) };
}

export function drawCard<T extends { id: string }>(deck: Deck<T>, rng: () => number): { card: T | null; deck: Deck<T> } {
  if (deck.items.length === 0) return { card: null, deck };
  const queue = deck.queue.length > 0 ? deck.queue : shuffleWith(rng, deck.items.map((i) => i.id));
  const [id, ...rest] = queue;
  return { card: deck.items.find((i) => i.id === id) ?? null, deck: { items: deck.items, queue: rest } };
}
