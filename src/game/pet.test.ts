import { describe, it, expect } from 'vitest';
import {
  activeSeason,
  applyCare,
  availableWardrobe,
  canWorkOn,
  createPet,
  decay,
  isFrozen,
  isInSeason,
  msUntilFreeze,
  isOwned,
  loadPet,
  moodOf,
  PET_KEY,
  savePet,
  stageFor,
  WARDROBE,
  wear,
} from './pet';

const HOUR = 3_600_000;
const T0 = 1_700_000_000_000;
const right = { correct: true, category: 'theory' as const };
const wrong = { correct: false, category: 'theory' as const };

function grown(growth: number) {
  return { ...createPet('Pip', 'chick', T0), growth };
}

describe('pet', () => {
  it('hatches after 3 growth and reaches Board-Ready at 80', () => {
    expect(stageFor(0).stage).toBe('egg');
    expect(stageFor(3).stage).toBe('baby');
    expect(stageFor(80).stage).toBe('adult');
    expect(stageFor(80).next).toBeNull();
  });

  it('only correct answers help', () => {
    const pet = { ...grown(10), fullness: 20 };
    expect(applyCare(pet, 'feed', wrong, { now: T0 }).pet.fullness).toBe(20);
    const r = applyCare(pet, 'feed', right, { now: T0 });
    expect(r.pet.fullness).toBe(55);
    expect(r.pet.growth).toBe(11);
  });

  it('problems give double growth and report stage changes', () => {
    const r = applyCare(grown(2), 'hatch', { correct: true, category: 'problem' }, { now: T0 });
    expect(r.pet.growth).toBe(4);
    expect(r.grewTo).toBe('baby');
  });

  it('stats decay over time but eggs do not', () => {
    const baby = decay(grown(5), T0 + 10 * HOUR);
    expect(baby.fullness).toBe(40);
    expect(baby.joy).toBe(50);
    expect(baby.clean).toBe(60);
    expect(decay(grown(0), T0 + 10 * HOUR).fullness).toBe(80);
    expect(decay(grown(5), T0 + 1000 * HOUR).fullness).toBe(0);
  });

  it('mood follows the lowest and average stats', () => {
    expect(moodOf(grown(5))).toBe('happy');
    expect(moodOf({ ...grown(5), joy: 10 })).toBe('sad');
    expect(moodOf({ ...grown(5), fullness: 50, joy: 50, clean: 50 })).toBe('okay');
  });

  it('unlocks a wardrobe item after enough correct answers and puts it on', () => {
    let pet = grown(5);
    let r = applyCare(pet, 'dress', right, { itemId: 'scarf', now: T0 });
    expect(r.unlocked).toBeNull();
    r = applyCare(r.pet, 'dress', right, { itemId: 'scarf', now: T0 });
    expect(r.unlocked?.id).toBe('scarf');
    expect(r.pet.wearing.neck).toBe('scarf');
    pet = wear(r.pet, 'neck', null);
    expect(pet.wearing.neck).toBeUndefined();
    expect(isOwned(pet, 'scarf')).toBe(true);
  });

  it('locks items above the pet stage', () => {
    const r = applyCare(grown(5), 'dress', right, { itemId: 'grad', now: T0 });
    expect(r.pet.unlock.grad).toBeUndefined();
  });

  it('cannot wear items it does not own', () => {
    expect(wear(grown(5), 'hat', 'cap').wearing.hat).toBeUndefined();
  });

  it('round-trips through storage and drops bad data', () => {
    const m = new Map<string, string>();
    const storage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    const pet = { ...grown(9), unlock: { cap: 1, bogus: 5 }, wearing: { hat: 'cap', face: 'glasses' } };
    savePet(storage, pet);
    const back = loadPet(storage)!;
    expect(back.growth).toBe(9);
    expect(back.unlock).toEqual({ cap: 1 });
    expect(back.wearing).toEqual({ hat: 'cap' });
    m.set(PET_KEY, '{"name":"x","species":"unicorn"}');
    expect(loadPet(storage)).toBeNull();
    m.set(PET_KEY, 'not json');
    expect(loadPet(storage)).toBeNull();
  });

  it('handles seasons including year-boundary wrap and multi-range exam seasons', () => {
    const byId = (id: string) => WARDROBE.find((w) => w.id === id)!;
    const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12, 0, 0);

    // Christmas: 12-01..01-06
    expect(isInSeason(byId('santa'), d(2026, 11, 30))).toBe(false);
    expect(isInSeason(byId('santa'), d(2026, 12, 1))).toBe(true);
    expect(isInSeason(byId('santa'), d(2026, 12, 31))).toBe(true);
    expect(isInSeason(byId('santa'), d(2027, 1, 1))).toBe(true);
    expect(isInSeason(byId('santa'), d(2027, 1, 6))).toBe(true);
    expect(isInSeason(byId('santa'), d(2027, 1, 7))).toBe(false);
    expect(isInSeason(byId('parol'), d(2027, 1, 6))).toBe(true);
    expect(activeSeason(byId('santa'), d(2026, 12, 31))).toEqual({ label: 'Christmas', daysLeft: 6 });
    expect(activeSeason(byId('santa'), d(2027, 1, 1))).toEqual({ label: 'Christmas', daysLeft: 5 });
    expect(activeSeason(byId('santa'), d(2027, 1, 6))).toEqual({ label: 'Christmas', daysLeft: 0 });

    // New Year: 12-26..01-10
    expect(isInSeason(byId('party'), d(2026, 12, 25))).toBe(false);
    expect(isInSeason(byId('party'), d(2026, 12, 26))).toBe(true);
    expect(isInSeason(byId('party'), d(2027, 1, 10))).toBe(true);
    expect(isInSeason(byId('party'), d(2027, 1, 11))).toBe(false);

    // Valentine's: 02-07..02-20
    expect(isInSeason(byId('heart'), d(2026, 2, 6))).toBe(false);
    expect(isInSeason(byId('heart'), d(2026, 2, 14))).toBe(true);
    expect(isInSeason(byId('heart'), d(2026, 2, 21))).toBe(false);

    // Board exam season: 05-01..05-31 and 09-15..10-15
    expect(isInSeason(byId('pencil'), d(2026, 4, 30))).toBe(false);
    expect(isInSeason(byId('pencil'), d(2026, 5, 15))).toBe(true);
    expect(isInSeason(byId('pencil'), d(2026, 6, 1))).toBe(false);
    expect(isInSeason(byId('pencil'), d(2026, 9, 15))).toBe(true);
    expect(isInSeason(byId('pencil'), d(2026, 10, 15))).toBe(true);
    expect(isInSeason(byId('pencil'), d(2026, 10, 16))).toBe(false);

    // Non-seasonal items always available
    expect(isInSeason(byId('medal'), d(2026, 7, 4))).toBe(true);
    const julIds = availableWardrobe(d(2026, 7, 4)).map((w) => w.id);
    expect(julIds).toContain('medal');
    expect(julIds).not.toContain('santa');
    expect(julIds).not.toContain('pencil');

    const dec28Ids = availableWardrobe(d(2026, 12, 28)).map((w) => w.id);
    expect(dec28Ids).toEqual(expect.arrayContaining(['santa', 'parol', 'party', 'medal']));
    expect(dec28Ids).not.toContain('heart');
  });

  it('refuses out-of-season unowned items but keeps owned seasonal items wearable', () => {
    const july = new Date(2026, 6, 4, 12, 0, 0);
    const dec = new Date(2026, 11, 20, 12, 0, 0);
    const kid = grown(20);

    expect(canWorkOn(kid, 'santa', july)).toBe(false);
    expect(canWorkOn(kid, 'santa', dec)).toBe(true);

    // applyCare refuses out-of-season dress progress
    const blocked = applyCare(kid, 'dress', right, { itemId: 'santa', now: july.getTime() });
    expect(blocked.pet.unlock.santa).toBeUndefined();

    // Unlock santa during Christmas, then wear it in July
    let pet = { ...kid, updatedAt: dec.getTime() };
    for (let i = 0; i < 3; i++) {
      pet = applyCare(pet, 'dress', right, { itemId: 'santa', now: dec.getTime() }).pet;
    }
    expect(isOwned(pet, 'santa')).toBe(true);
    expect(canWorkOn(pet, 'santa', dec)).toBe(false);

    const takenOff = wear(pet, 'hat', null);
    expect(takenOff.wearing.hat).toBeUndefined();
    const putBackOn = wear(takenOff, 'hat', 'santa');
    expect(putBackOn.wearing.hat).toBe('santa');
  });

  it('loadPet keeps new seasonal and medal items', () => {
    const m = new Map<string, string>();
    const storage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    const pet = {
      ...grown(80),
      unlock: { santa: 3, parol: 4, party: 2, heart: 3, pencil: 4, medal: 10 },
      wearing: { hat: 'santa', face: 'pencil', neck: 'medal' },
    };
    savePet(storage, pet);
    const back = loadPet(storage)!;
    expect(back.unlock).toEqual({ santa: 3, parol: 4, party: 2, heart: 3, pencil: 4, medal: 10 });
    expect(back.wearing).toEqual({ hat: 'santa', face: 'pencil', neck: 'medal' });
  });
  it('freezes a hatched pet after a day without food, and stats stop there', () => {
    const pet = grown(5);
    expect(msUntilFreeze(pet, T0 + 20 * HOUR)).toBe(4 * HOUR);
    const at23 = decay(pet, T0 + 23 * HOUR);
    expect(isFrozen(at23)).toBe(false);
    const later = decay(pet, T0 + 50 * HOUR);
    expect(later.frozenAt).toBe(T0 + 24 * HOUR);
    expect(later.fullness).toBe(0); // 80 - 4 * 24, clamped
    expect(later.joy).toBe(8); // 80 - 3 * 24: decay stopped at the freeze
    expect(decay(later, T0 + 90 * HOUR).joy).toBe(8);
    expect(msUntilFreeze(later)).toBeNull();
  });

  it('feeding resets the freeze timer; playing does not', () => {
    const fed = applyCare(grown(5), 'feed', right, { now: T0 + 20 * HOUR }).pet;
    expect(fed.lastFedAt).toBe(T0 + 20 * HOUR);
    expect(isFrozen(decay(fed, T0 + 40 * HOUR))).toBe(false);
    const played = applyCare(grown(5), 'play', right, { now: T0 + 20 * HOUR }).pet;
    expect(isFrozen(decay(played, T0 + 25 * HOUR))).toBe(true);
  });

  it('a frozen pet only responds to thawing, and 3 correct answers thaw it', () => {
    let pet = decay(grown(5), T0 + 30 * HOUR);
    const now = T0 + 30 * HOUR;
    const fed = applyCare(pet, 'feed', right, { now });
    expect(isFrozen(fed.pet)).toBe(true);
    expect(fed.pet.growth).toBe(5);
    expect(applyCare(pet, 'thaw', wrong, { now }).pet.thaw).toBe(0);
    pet = applyCare(pet, 'thaw', right, { now }).pet;
    pet = applyCare(pet, 'thaw', right, { now }).pet;
    expect(pet.thaw).toBe(2);
    expect(isFrozen(pet)).toBe(true);
    pet = applyCare(pet, 'thaw', right, { now }).pet;
    expect(isFrozen(pet)).toBe(false);
    expect(pet.thaw).toBe(0);
    expect(pet.lastFedAt).toBe(now);
    expect(pet.fullness).toBe(40);
  });

  it('eggs never freeze, and hatching starts a fresh day', () => {
    expect(isFrozen(decay(grown(0), T0 + 100 * HOUR))).toBe(false);
    const r = applyCare(grown(2), 'hatch', right, { now: T0 + 100 * HOUR });
    expect(r.grewTo).toBe('baby');
    expect(r.pet.lastFedAt).toBe(T0 + 100 * HOUR);
    expect(isFrozen(decay(r.pet, T0 + 110 * HOUR))).toBe(false);
  });

  it('old saves without a feeding time get a fresh day', () => {
    const m = new Map<string, string>([[PET_KEY, JSON.stringify({ name: 'Old', species: 'cat', growth: 9, updatedAt: T0 })]]);
    const back = loadPet({ getItem: (k: string) => m.get(k) ?? null })!;
    expect(back.frozenAt).toBeNull();
    expect(back.lastFedAt).toBeGreaterThan(T0);
  });
});
