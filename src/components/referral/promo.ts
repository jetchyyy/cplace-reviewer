/** When referral promos were last dismissed or shown, so they don't nag. Per device. */
const CARD_KEY = 'cpa-ref-promo-dismissed';
const SPOTLIGHT_KEY = 'cpa-ref-spotlight-seen';

export const CARD_SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
/** Show the one-time spotlight only to people who have actually started reviewing. */
export const SPOTLIGHT_MIN_QUESTIONS = 10;

const readTime = (key: string): number | null => {
  try {
    const v = Number(localStorage.getItem(key));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
};
const writeNow = (key: string) => {
  try {
    localStorage.setItem(key, String(Date.now()));
  } catch {
    /* storage blocked: the promo just shows again next time */
  }
};

export function cardSnoozed(now = Date.now()): boolean {
  const t = readTime(CARD_KEY);
  return t !== null && now - t < CARD_SNOOZE_MS;
}
export const snoozeCard = () => writeNow(CARD_KEY);

export const spotlightSeen = () => readTime(SPOTLIGHT_KEY) !== null;
export const markSpotlightSeen = () => writeNow(SPOTLIGHT_KEY);

/** Total questions answered on this device (from the synced stats). */
export function totalAnswered(): number {
  try {
    const s = JSON.parse(localStorage.getItem('cpa-user-stats') ?? 'null') as { totalQuestionsAttempted?: number } | null;
    return Number(s?.totalQuestionsAttempted) || 0;
  } catch {
    return 0;
  }
}
