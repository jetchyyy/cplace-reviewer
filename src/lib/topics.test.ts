import { describe, it, expect } from 'vitest';
import { topicsFor, parseTopic, byTopic, playQuery } from './topics';
import { getPool } from '../data/questionBank';

describe('topics', () => {
  it('lists the official coverage topics for a subject, none for All', () => {
    expect(topicsFor('TAX')).toContain('Documentary Stamp Tax (DST)');
    expect(topicsFor('ALL')).toEqual([]);
  });
  it('accepts only a topic that belongs to the subject', () => {
    expect(parseTopic('TAX', 'Documentary Stamp Tax (DST)')).toBe('Documentary Stamp Tax (DST)');
    expect(parseTopic('FAR', 'Documentary Stamp Tax (DST)')).toBeNull();
    expect(parseTopic('ALL', 'Documentary Stamp Tax (DST)')).toBeNull();
    expect(parseTopic('TAX', null)).toBeNull();
  });
  it('filters items by topic, or returns all when no topic', () => {
    const items = [{ topic: 'A' }, { topic: 'B' }, {}];
    expect(byTopic(items, 'A')).toEqual([{ topic: 'A' }]);
    expect(byTopic(items, null)).toHaveLength(3);
  });
  it('builds an encoded query string that round-trips', () => {
    const q = playQuery({ subject: 'TAX', type: 'all', topic: "Transfer Taxes (Estate Tax & Donor's Tax)" });
    const p = new URLSearchParams(q.slice(1));
    expect(p.get('topic')).toBe("Transfer Taxes (Estate Tax & Donor's Tax)");
    expect(playQuery({ subject: 'ALL', type: 'theory', topic: null })).toBe('?subject=ALL&type=theory');
  });
  it('narrows the question pool to a topic', () => {
    const pool = getPool('TAX', 'all', 'Documentary Stamp Tax (DST)');
    expect(pool.length).toBeGreaterThanOrEqual(6);
    expect(pool.every((q) => q.topic === 'Documentary Stamp Tax (DST)')).toBe(true);
    expect(getPool('TAX', 'all').length).toBeGreaterThan(pool.length);
  });
});
