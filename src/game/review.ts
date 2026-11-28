/** One line in the optional post-game review. */
export interface ReviewItem {
  id: string;
  prompt: string;
  correct: boolean;
  yourAnswer?: string;
  correctAnswer?: string;
  explanation?: string;
  /** Short label such as the subject or "Hint used". */
  tag?: string;
}

export type ReviewFilter = 'all' | 'wrong' | 'right';

export function reviewCounts(items: ReviewItem[]): { total: number; right: number; wrong: number } {
  const right = items.filter((i) => i.correct).length;
  return { total: items.length, right, wrong: items.length - right };
}

export function filterReview(items: ReviewItem[], filter: ReviewFilter): ReviewItem[] {
  if (filter === 'all') return items;
  return items.filter((i) => (filter === 'right' ? i.correct : !i.correct));
}
