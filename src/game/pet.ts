import type { QuestionCategory } from '../types';

/** Study Buddy: a pet that only grows, eats, plays, gets clean and dresses up when you answer questions. */
export const PET_KEY = 'cpa-pet';

export type PetSpecies = 'chick' | 'cat' | 'dragon';
export type PetStage = 'egg' | 'baby' | 'kid' | 'teen' | 'adult';
export type PetMood = 'happy' | 'okay' | 'sad';
export type PetStat = 'fullness' | 'joy' | 'clean';
export type CareAction = 'hatch' | 'feed' | 'play' | 'clean' | 'dress' | 'thaw';
export type WearSlot = 'hat' | 'face' | 'neck';

export interface PetState {
  version: 1;
  name: string;
  species: PetSpecies;
  /** Growth points: 1 per correct theory answer, 2 per correct problem. */
  growth: number;
  fullness: number;
  joy: number;
  clean: number;
  /** When stats were last decayed (ms). */
  updatedAt: number;
  /** Correct answers put toward each wardrobe item; owned once it reaches the item's cost. */
  unlock: Record<string, number>;
  wearing: Partial<Record<WearSlot, string>>;
  bornAt: number;
  /** Last time it was fed (or hatched, or thawed). A day without food freezes it. */
  lastFedAt: number;
  /** When it froze; null while it's fine. Frozen pets stop changing until thawed. */
  frozenAt: number | null;
  /** Correct answers put toward thawing it out. */
  thaw: number;
}

export const SPECIES: { id: PetSpecies; name: string; blurb: string }[] = [
  { id: 'chick', name: 'Chick', blurb: 'Cheerful and always hungry' },
  { id: 'cat', name: 'Cat', blurb: 'Calm, curious, a little picky' },
  { id: 'dragon', name: 'Dragon', blurb: 'Small now, fierce at exam time' },
];

export const STAGES: { id: PetStage; name: string; minGrowth: number }[] = [
  { id: 'egg', name: 'Egg', minGrowth: 0 },
  { id: 'baby', name: 'Baby', minGrowth: 3 },
  { id: 'kid', name: 'Kid', minGrowth: 15 },
  { id: 'teen', name: 'Teen', minGrowth: 40 },
  { id: 'adult', name: 'Board-Ready', minGrowth: 80 },
];

export interface SeasonRange {
  /** Inclusive start in MM-DD. */
  from: string;
  /** Inclusive end in MM-DD; may wrap across the new year (e.g. 12-01..01-06). */
  to: string;
  label: string;
}

export interface WardrobeItem {
  id: string;
  name: string;
  slot: WearSlot;
  /** Correct answers needed to unlock. */
  cost: number;
  minStage: PetStage;
  season?: SeasonRange | SeasonRange[];
}

export const WARDROBE: WardrobeItem[] = [
  { id: 'cap', name: 'Study Cap', slot: 'hat', cost: 1, minStage: 'baby' },
  { id: 'scarf', name: 'Scarf', slot: 'neck', cost: 2, minStage: 'baby' },
  { id: 'bow', name: 'Bow', slot: 'hat', cost: 2, minStage: 'baby' },
  { id: 'glasses', name: 'Reading Glasses', slot: 'face', cost: 3, minStage: 'baby' },
  { id: 'tie', name: 'Necktie', slot: 'neck', cost: 4, minStage: 'kid' },
  { id: 'shades', name: 'Sunglasses', slot: 'face', cost: 5, minStage: 'kid' },
  { id: 'visor', name: "Auditor's Visor", slot: 'hat', cost: 6, minStage: 'teen' },
  { id: 'grad', name: 'Graduation Cap', slot: 'hat', cost: 8, minStage: 'adult' },
  { id: 'medal', name: 'Board Passer Medal', slot: 'neck', cost: 10, minStage: 'adult' },
  {
    id: 'santa',
    name: 'Santa Hat',
    slot: 'hat',
    cost: 3,
    minStage: 'baby',
    season: { from: '12-01', to: '01-06', label: 'Christmas' },
  },
  {
    id: 'parol',
    name: 'Parol Lantern Necklace',
    slot: 'neck',
    cost: 4,
    minStage: 'baby',
    season: { from: '12-01', to: '01-06', label: 'Christmas' },
  },
  {
    id: 'party',
    name: 'New Year Party Hat',
    slot: 'hat',
    cost: 3,
    minStage: 'baby',
    season: { from: '12-26', to: '01-10', label: 'New Year' },
  },
  {
    id: 'heart',
    name: 'Heart Glasses',
    slot: 'face',
    cost: 3,
    minStage: 'baby',
    season: { from: '02-07', to: '02-20', label: "Valentine's" },
  },
  {
    id: 'pencil',
    name: 'Lucky Pencil',
    slot: 'face',
    cost: 4,
    minStage: 'kid',
    season: [
      { from: '05-01', to: '05-31', label: 'Board exam season' },
      { from: '09-15', to: '10-15', label: 'Board exam season' },
    ],
  },
];

/** Points lost per hour, so a pet left alone for a day gets hungry but never disappears. */
export const DECAY_PER_HOUR: Record<PetStat, number> = { fullness: 4, joy: 3, clean: 2 };
/** Points gained for one correct answer. */
export const CARE_GAIN: Record<Exclude<CareAction, 'hatch' | 'dress' | 'thaw'>, { stat: PetStat; amount: number }> = {
  feed: { stat: 'fullness', amount: 35 },
  play: { stat: 'joy', amount: 35 },
  clean: { stat: 'clean', amount: 50 },
};

/** A hatched pet that goes this long without food freezes. */
export const FREEZE_AFTER_MS = 24 * 3_600_000;
/** Correct answers needed to thaw a frozen pet. */
export const THAW_NEEDED = 3;
/** Show a warning when it will freeze within this long. */
export const FREEZE_WARNING_MS = 6 * 3_600_000;

const clamp = (n: number) => Math.max(0, Math.min(100, n));
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const stageIdx = (s: PetStage) => STAGES.findIndex((x) => x.id === s);

export function createPet(name: string, species: PetSpecies, now = Date.now()): PetState {
  return {
    version: 1,
    name: name.trim().slice(0, 20) || 'Buddy',
    species,
    growth: 0,
    fullness: 80,
    joy: 80,
    clean: 80,
    updatedAt: now,
    unlock: {},
    wearing: {},
    bornAt: now,
    lastFedAt: now,
    frozenAt: null,
    thaw: 0,
  };
}

/** Reads the saved pet, or null when there is none or it is unreadable. Never throws. */
export function loadPet(storage: Pick<Storage, 'getItem'>): PetState | null {
  let raw: unknown;
  try {
    const s = storage.getItem(PET_KEY);
    raw = s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
  if (!isObj(raw) || typeof raw.name !== 'string' || !SPECIES.some((s) => s.id === raw.species)) return null;
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const pet = createPet(raw.name, raw.species as PetSpecies, num(raw.updatedAt, Date.now()));
  pet.growth = Math.max(0, num(raw.growth, 0));
  pet.fullness = clamp(num(raw.fullness, 80));
  pet.joy = clamp(num(raw.joy, 80));
  pet.clean = clamp(num(raw.clean, 80));
  pet.bornAt = num(raw.bornAt, pet.updatedAt);
  // pets saved before freezing existed get a fresh day instead of freezing on load
  pet.lastFedAt = num(raw.lastFedAt, Date.now());
  pet.frozenAt = typeof raw.frozenAt === 'number' && Number.isFinite(raw.frozenAt) ? raw.frozenAt : null;
  pet.thaw = pet.frozenAt === null ? 0 : Math.min(THAW_NEEDED - 1, Math.max(0, num(raw.thaw, 0)));
  if (isObj(raw.unlock)) {
    for (const item of WARDROBE) {
      const v = raw.unlock[item.id];
      if (typeof v === 'number' && v > 0) pet.unlock[item.id] = Math.min(item.cost, v);
    }
  }
  if (isObj(raw.wearing)) {
    for (const [slot, id] of Object.entries(raw.wearing)) {
      const item = WARDROBE.find((w) => w.id === id && w.slot === slot);
      if (item && isOwned(pet, item.id)) pet.wearing[item.slot] = item.id;
    }
  }
  return pet;
}

/** Fired on window after the pet is saved, so every view of it updates. */
export const PET_CHANGE_EVENT = 'cpa-pet-change';

export function savePet(storage: Pick<Storage, 'setItem'>, pet: PetState): void {
  try {
    storage.setItem(PET_KEY, JSON.stringify(pet));
  } catch {
    // storage full or blocked: the pet lives in memory for this session
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(PET_CHANGE_EVENT, { detail: pet }));
}

export function stageFor(growth: number): { stage: PetStage; name: string; next: (typeof STAGES)[number] | null; progress: number } {
  let i = 0;
  for (let k = 0; k < STAGES.length; k++) if (growth >= STAGES[k].minGrowth) i = k;
  const cur = STAGES[i];
  const next = STAGES[i + 1] ?? null;
  const progress = next ? (growth - cur.minGrowth) / (next.minGrowth - cur.minGrowth) : 1;
  return { stage: cur.id, name: cur.name, next, progress: Math.min(1, Math.max(0, progress)) };
}

/**
 * Applies the hunger, boredom and mess that built up since the last update. Eggs don't decay.
 * A hatched pet left unfed for FREEZE_AFTER_MS freezes at that moment, and frozen pets don't change.
 */
export function decay(pet: PetState, now = Date.now()): PetState {
  if (stageFor(pet.growth).stage === 'egg' || pet.frozenAt !== null || now <= pet.updatedAt) {
    return { ...pet, updatedAt: Math.max(pet.updatedAt, now) };
  }
  const freezesAt = pet.lastFedAt + FREEZE_AFTER_MS;
  const until = Math.min(now, Math.max(pet.updatedAt, freezesAt));
  const hours = (until - pet.updatedAt) / 3_600_000;
  return {
    ...pet,
    fullness: clamp(pet.fullness - DECAY_PER_HOUR.fullness * hours),
    joy: clamp(pet.joy - DECAY_PER_HOUR.joy * hours),
    clean: clamp(pet.clean - DECAY_PER_HOUR.clean * hours),
    updatedAt: now,
    frozenAt: now >= freezesAt ? freezesAt : null,
  };
}

export const isFrozen = (pet: PetState): boolean => pet.frozenAt !== null;

/** Milliseconds until a hatched pet freezes, or null for eggs and pets already frozen. */
export function msUntilFreeze(pet: PetState, now = Date.now()): number | null {
  if (stageFor(pet.growth).stage === 'egg' || pet.frozenAt !== null) return null;
  return Math.max(0, pet.lastFedAt + FREEZE_AFTER_MS - now);
}

export function moodOf(pet: PetState): PetMood {
  const low = Math.min(pet.fullness, pet.joy, pet.clean);
  if (low < 25) return 'sad';
  if ((pet.fullness + pet.joy + pet.clean) / 3 >= 70) return 'happy';
  return 'okay';
}

/** The stat that needs care most, or null when all are fine. */
export function neediest(pet: PetState): PetStat | null {
  const stats: PetStat[] = ['fullness', 'joy', 'clean'];
  const low = stats.reduce((a, b) => (pet[b] < pet[a] ? b : a));
  return pet[low] < 50 ? low : null;
}

const DAY_MS = 86_400_000;

function formatMmDd(date: Date): string {
  return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function seasonRanges(season: WardrobeItem['season']): SeasonRange[] {
  if (!season) return [];
  return Array.isArray(season) ? season : [season];
}

function matchRange(range: SeasonRange, date: Date): number | null {
  const mmdd = formatMmDd(date);
  const wraps = range.from > range.to;
  const inRange = wraps ? mmdd >= range.from || mmdd <= range.to : mmdd >= range.from && mmdd <= range.to;
  if (!inRange) return null;
  const [toMonth, toDay] = range.to.split('-').map(Number);
  const endYear = wraps && mmdd >= range.from ? date.getFullYear() + 1 : date.getFullYear();
  const todayUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const endUtc = Date.UTC(endYear, toMonth - 1, toDay);
  return Math.max(0, Math.round((endUtc - todayUtc) / DAY_MS));
}

/** Returns the active season label and remaining days for a seasonal item, or null when not seasonal or out of season. */
export function activeSeason(item: WardrobeItem, date: Date = new Date()): { label: string; daysLeft: number } | null {
  for (const range of seasonRanges(item.season)) {
    const daysLeft = matchRange(range, date);
    if (daysLeft !== null) return { label: range.label, daysLeft };
  }
  return null;
}

/** True for non-seasonal items and for seasonal items whose date window includes `date`. */
export function isInSeason(item: WardrobeItem, date: Date = new Date()): boolean {
  if (!item.season) return true;
  return activeSeason(item, date) !== null;
}

/** Non-seasonal wardrobe items plus seasonal items active on `date`. Owned items stay wearable regardless. */
export function availableWardrobe(date: Date = new Date()): WardrobeItem[] {
  return WARDROBE.filter((item) => isInSeason(item, date));
}

export function isOwned(pet: PetState, itemId: string): boolean {
  const item = WARDROBE.find((w) => w.id === itemId);
  return !!item && (pet.unlock[itemId] ?? 0) >= item.cost;
}

export function canWorkOn(pet: PetState, itemId: string, now: Date = new Date()): boolean {
  const item = WARDROBE.find((w) => w.id === itemId);
  return (
    !!item &&
    !isOwned(pet, itemId) &&
    isInSeason(item, now) &&
    stageIdx(stageFor(pet.growth).stage) >= stageIdx(item.minStage)
  );
}

export interface CareResult {
  pet: PetState;
  grewTo: PetStage | null;
  unlocked: WardrobeItem | null;
}

/**
 * Applies one answered question to the pet. Only correct answers help: they raise the
 * action's stat (or move a wardrobe item closer to unlocked) and add growth.
 */
export function applyCare(
  pet: PetState,
  action: CareAction,
  answer: { correct: boolean; category: QuestionCategory },
  opts: { itemId?: string; now?: number } = {},
): CareResult {
  const now = opts.now ?? Date.now();
  const before = decay(pet, now);
  if (!answer.correct) return { pet: before, grewTo: null, unlocked: null };

  // A frozen pet can only be thawed; it doesn't grow until it's warm again.
  if (before.frozenAt !== null) {
    if (action !== 'thaw') return { pet: before, grewTo: null, unlocked: null };
    const thaw = before.thaw + 1;
    if (thaw < THAW_NEEDED) return { pet: { ...before, thaw }, grewTo: null, unlocked: null };
    return {
      pet: { ...before, thaw: 0, frozenAt: null, lastFedAt: now, fullness: Math.max(before.fullness, 40) },
      grewTo: null,
      unlocked: null,
    };
  }
  if (action === 'thaw') return { pet: before, grewTo: null, unlocked: null };

  const next: PetState = { ...before, unlock: { ...before.unlock }, wearing: { ...before.wearing } };
  next.growth = before.growth + (answer.category === 'problem' ? 2 : 1);

  let unlocked: WardrobeItem | null = null;
  if (action === 'dress') {
    const item = WARDROBE.find((w) => w.id === opts.itemId);
    const nowDate = new Date(now);
    if (item && canWorkOn(before, item.id, nowDate)) {
      next.unlock[item.id] = (next.unlock[item.id] ?? 0) + 1;
      if (next.unlock[item.id] >= item.cost) {
        unlocked = item;
        next.wearing[item.slot] = item.id;
      }
    }
  } else if (action !== 'hatch') {
    const { stat, amount } = CARE_GAIN[action];
    next[stat] = clamp(next[stat] + amount);
    if (action === 'feed') next.lastFedAt = now;
  }

  const was = stageFor(before.growth).stage;
  const stage = stageFor(next.growth).stage;
  // a freshly hatched pet starts its first day with a full tummy
  if (was === 'egg' && stage !== 'egg') {
    next.lastFedAt = now;
    next.updatedAt = now;
  }
  return { pet: next, grewTo: stage !== was ? stage : null, unlocked };
}

/** Puts on an owned item, or takes off whatever is in the slot when `itemId` is null. */
export function wear(pet: PetState, slot: WearSlot, itemId: string | null): PetState {
  const wearing = { ...pet.wearing };
  if (itemId === null) delete wearing[slot];
  else {
    const item = WARDROBE.find((w) => w.id === itemId);
    if (!item || item.slot !== slot || !isOwned(pet, itemId)) return pet;
    wearing[slot] = itemId;
  }
  return { ...pet, wearing };
}
