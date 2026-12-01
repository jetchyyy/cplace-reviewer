/**
 * Referral code captured from an invite link (/r/CODE or ?ref=CODE). It is kept on the
 * device until the visitor has an account, so it survives Google sign-in leaving the page.
 */
export const REF_KEY = 'cpa-ref-code';
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export const REF_CODE_RE = /^[A-Za-z0-9]{4,12}$/;
export const normalizeRefCode = (c: string) => c.trim().toUpperCase();

export function saveRefCode(code: string): void {
  if (!REF_CODE_RE.test(code.trim())) return;
  try {
    localStorage.setItem(REF_KEY, JSON.stringify({ code: normalizeRefCode(code), savedAt: Date.now() }));
  } catch {
    /* storage blocked: they can still type the code */
  }
}

export function readRefCode(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(REF_KEY) ?? 'null') as { code: string; savedAt: number } | null;
    if (!v || Date.now() - v.savedAt > MAX_AGE_MS || !REF_CODE_RE.test(v.code)) return null;
    return v.code;
  } catch {
    return null;
  }
}

export function clearRefCode(): void {
  try {
    localStorage.removeItem(REF_KEY);
  } catch {
    /* ignore */
  }
}

export const inviteLink = (code: string) => `${window.location.origin}/r/${code}`;

/** Whole days of Pro left (0 when none). */
export function proDaysLeft(proUntil: string | null | undefined, now = Date.now()): number {
  if (!proUntil) return 0;
  const ms = Date.parse(proUntil) - now;
  return ms > 0 ? Math.ceil(ms / 86_400_000) : 0;
}
