import { Question, QuestionCategory } from '../types';

/** Which questions to include: everything, theory only, or problem solving only. */
export type QuestionTypeFilter = 'all' | QuestionCategory;

export const QUESTION_TYPE_LABELS: Record<QuestionTypeFilter, string> = {
  all: 'All',
  theory: 'Theory',
  problem: 'Problem Solving',
};

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  theory: 'Theory',
  problem: 'Problem Solving',
};

/** Reads the `type` URL param; anything unrecognised means "all". */
export function parseQuestionType(value: string | null): QuestionTypeFilter {
  return value === 'theory' || value === 'problem' ? value : 'all';
}

export function filterByQuestionType(pool: Question[], type: QuestionTypeFilter): Question[] {
  if (type === 'all') return pool;
  return pool.filter((q) => q.category === type);
}
