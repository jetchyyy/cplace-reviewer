import { describe, expect, it } from 'vitest';
import { nextSittings } from './profile';

const labels = (d: Date) => nextSittings(d).map((s) => s.label);

describe('nextSittings', () => {
  it('shows the next May and October from late 2026', () => {
    expect(labels(new Date(2026, 10, 30))).toEqual(['May 2027', 'October 2027']);
  });

  it('rolls forward on its own once it is 2027', () => {
    expect(labels(new Date(2027, 5, 15))).toEqual(['October 2027', 'May 2028']);
    expect(labels(new Date(2027, 10, 1))).toEqual(['May 2028', 'October 2028']);
  });

  it('keeps working years ahead', () => {
    expect(labels(new Date(2031, 0, 10))).toEqual(['May 2031', 'October 2031']);
  });
});
