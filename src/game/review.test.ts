import { describe, it, expect } from 'vitest';
import { filterReview, reviewCounts, type ReviewItem } from './review';

const items: ReviewItem[] = [
  { id: 'a', prompt: 'Q1', correct: true },
  { id: 'b', prompt: 'Q2', correct: false, yourAnswer: 'X', correctAnswer: 'Y' },
  { id: 'c', prompt: 'Q3', correct: false },
];

describe('review', () => {
  it('counts right and wrong items', () => {
    expect(reviewCounts(items)).toEqual({ total: 3, right: 1, wrong: 2 });
    expect(reviewCounts([])).toEqual({ total: 0, right: 0, wrong: 0 });
  });
  it('filters by outcome and keeps the original order', () => {
    expect(filterReview(items, 'all').map((i) => i.id)).toEqual(['a', 'b', 'c']);
    expect(filterReview(items, 'wrong').map((i) => i.id)).toEqual(['b', 'c']);
    expect(filterReview(items, 'right').map((i) => i.id)).toEqual(['a']);
  });
});
