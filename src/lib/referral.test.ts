import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearRefCode, proDaysLeft, readRefCode, saveRefCode, REF_KEY } from './referral';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
});

describe('referral code storage', () => {
  beforeEach(() => store.clear());

  it('saves an uppercased code and reads it back', () => {
    saveRefCode(' jetch7k2 ');
    expect(readRefCode()).toBe('JETCH7K2');
    clearRefCode();
    expect(readRefCode()).toBeNull();
  });

  it('ignores codes that are not 4-12 letters or digits', () => {
    saveRefCode('a<b>');
    expect(readRefCode()).toBeNull();
  });

  it('forgets codes older than 30 days', () => {
    localStorage.setItem(REF_KEY, JSON.stringify({ code: 'OLDCODE', savedAt: Date.now() - 31 * 86_400_000 }));
    expect(readRefCode()).toBeNull();
  });
});

describe('proDaysLeft', () => {
  const now = Date.parse('2026-12-01T12:00:00Z');
  it('is 0 with no Pro or expired Pro', () => {
    expect(proDaysLeft(null, now)).toBe(0);
    expect(proDaysLeft('2026-11-30T00:00:00Z', now)).toBe(0);
  });
  it('rounds partial days up', () => {
    expect(proDaysLeft('2026-12-08T11:00:00Z', now)).toBe(7);
  });
});
