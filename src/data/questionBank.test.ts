import { describe, it, expect } from 'vitest';
import { getPool, subjectOf, QUESTIONS_BY_SUBJECT } from './questionBank';
import { SUBJECT_CODES } from '../types';

describe('questionBank', () => {
  it('holds at least 600 questions, one pool per subject code', () => {
    const perSubject = Object.values(QUESTIONS_BY_SUBJECT).reduce((n, qs) => n + qs.length, 0);
    expect(getPool('ALL', 'all')).toHaveLength(perSubject);
    expect(perSubject).toBeGreaterThanOrEqual(600);
    expect(Object.keys(QUESTIONS_BY_SUBJECT).sort()).toEqual([...SUBJECT_CODES].sort());
  });
  it('limits "all subjects" to the given track scope', () => {
    const cpa = ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS'] as const;
    const n = cpa.reduce((sum, s) => sum + QUESTIONS_BY_SUBJECT[s].length, 0);
    expect(getPool('ALL', 'all', null, [...cpa])).toHaveLength(n);
  });
  it('filters by subject and type', () => {
    const pool = getPool('RFBT', 'problem');
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.every((q) => q.category === 'problem' && q.id.startsWith('rfbt-'))).toBe(true);
  });
  it('maps a question id to its subject', () => {
    expect(subjectOf('afar-012')).toBe('AFAR');
  });
});
