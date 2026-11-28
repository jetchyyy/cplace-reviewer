export const SRS_KEY = 'cpa-srs';
/** Review gap in days for boxes 1..5. */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14];

export type Box = 1 | 2 | 3 | 4 | 5;
export type SrsState = Record<string, { box: Box; due: string }>;

/** Adds days to a YYYY-MM-DD date (calendar arithmetic in UTC, so no DST drift). */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return t.toISOString().slice(0, 10);
}

export function reviewCard(state: SrsState, cardId: string, gotIt: boolean, today: string): SrsState {
  const current = state[cardId]?.box ?? 1;
  const box = (gotIt ? Math.min(5, current + 1) : 1) as Box;
  return { ...state, [cardId]: { box, due: addDays(today, gotIt ? BOX_INTERVAL_DAYS[box - 1] : 0) } };
}

/** Cards to review today: overdue/due first (oldest first), then unseen in their given order. */
export function dueCardIds(allIds: string[], state: SrsState, today: string): string[] {
  const seenDue = allIds.filter((id) => state[id] && state[id].due <= today).sort((a, b) => state[a].due.localeCompare(state[b].due));
  const unseen = allIds.filter((id) => !state[id]);
  return [...seenDue, ...unseen];
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function loadSrs(storage: Pick<Storage, 'getItem'>): SrsState {
  try {
    const raw = JSON.parse(storage.getItem(SRS_KEY) ?? '{}');
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
    const out: SrsState = {};
    for (const [id, v] of Object.entries(raw as Record<string, { box?: unknown; due?: unknown }>)) {
      if (v && [1, 2, 3, 4, 5].includes(v.box as number) && typeof v.due === 'string' && DATE.test(v.due)) {
        out[id] = { box: v.box as Box, due: v.due };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveSrs(storage: Pick<Storage, 'setItem'>, state: SrsState): void {
  try {
    storage.setItem(SRS_KEY, JSON.stringify(state));
  } catch {
    // ignore: progress stays in memory
  }
}
