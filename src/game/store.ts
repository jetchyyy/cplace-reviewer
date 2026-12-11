import { currentStreak } from '../lib/activity';
import { dateKey } from './random';
import { weakestSubject, type GameEvent, type Mission } from './missions';
import { trackOf } from '../lib/tracks';
import { applyEvent, ensureToday, loadProgress, saveProgress, PROGRESS_KEY, type GameProgress } from './progress';

/** Same event name as useLocalStorage, so hooks on PROGRESS_KEY update live. */
export const SYNC_EVENT = 'local-storage-sync';

export interface RecordResult {
  progress: GameProgress;
  xpGained: number;
  rankedUp: boolean;
  newBadges: string[];
  completedMissions: Mission[];
}

const defaultStorage = (): Storage | null => (typeof localStorage === 'undefined' ? null : localStorage);

function readArray(storage: Storage, key: string): unknown[] {
  try {
    const v = JSON.parse(storage.getItem(key) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Subjects of the track saved in the device profile (CPA when none). */
function trackSubjectsFromStorage(storage: Storage) {
  try {
    return trackOf((JSON.parse(storage.getItem('cpa-profile') ?? 'null') as { track?: string } | null)?.track).subjects;
  } catch {
    return trackOf(null).subjects;
  }
}

export function weakestFromStorage(storage: Storage): ReturnType<typeof weakestSubject> {
  return weakestSubject(
    readArray(storage, 'cpa-quiz-history') as { subjectId: string; score: number; questions: unknown[] }[],
    readArray(storage, 'cpa-mistakes') as { subjectCode: string }[],
    trackSubjectsFromStorage(storage),
  );
}

/** Loads progress (rolling missions over to today), applies events in order, saves, and notifies listeners. */
export function readProgress(opts: { storage?: Storage | null; today?: string } = {}): GameProgress {
  const storage = opts.storage === undefined ? defaultStorage() : opts.storage;
  const today = opts.today ?? dateKey();
  if (!storage) return ensureToday(loadProgress({ getItem: () => null }), today, null);
  return ensureToday(loadProgress(storage), today, weakestFromStorage(storage), trackSubjectsFromStorage(storage));
}

export function recordEvents(events: GameEvent[], opts: { storage?: Storage | null; today?: string } = {}): RecordResult {
  const storage = opts.storage === undefined ? defaultStorage() : opts.storage;
  let progress = readProgress({ storage, today: opts.today });
  const streak = storage ? currentStreak(storage) : 0;
  const result: RecordResult = { progress, xpGained: 0, rankedUp: false, newBadges: [], completedMissions: [] };
  for (const e of events) {
    const r = applyEvent(progress, e, { streak });
    progress = r.progress;
    result.xpGained += r.xpGained;
    result.rankedUp ||= r.rankedUp;
    result.newBadges.push(...r.newBadges);
    result.completedMissions.push(...r.completedMissions);
  }
  result.progress = progress;
  if (storage) saveProgress(storage, progress);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key: PROGRESS_KEY, value: progress } }));
  }
  return result;
}

function commit(storage: Storage | null, progress: GameProgress): void {
  if (storage) saveProgress(storage, progress);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key: PROGRESS_KEY, value: progress } }));
  }
}

/**
 * Spends coins on a hint. Returns the updated progress, or null (and changes nothing) when the
 * balance is too low.
 */
export function spendCoins(amount: number, opts: { storage?: Storage | null; today?: string } = {}): GameProgress | null {
  const storage = opts.storage === undefined ? defaultStorage() : opts.storage;
  const progress = readProgress({ storage, today: opts.today });
  if (!Number.isFinite(amount) || amount < 0 || progress.coins < amount) return null;
  const next = { ...progress, coins: progress.coins - amount };
  commit(storage, next);
  return next;
}

/** Grants the Pro daily coin bonus once per local date. Returns the coins added (0 if already claimed). */
export function claimDailyCoinBonus(bonus: number, opts: { storage?: Storage | null; today?: string } = {}): number {
  const storage = opts.storage === undefined ? defaultStorage() : opts.storage;
  const today = opts.today ?? dateKey();
  const progress = readProgress({ storage, today });
  if (progress.coinBonusDate === today) return 0;
  commit(storage, { ...progress, coins: progress.coins + bonus, coinBonusDate: today });
  return bonus;
}
