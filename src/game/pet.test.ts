import { describe, it, expect } from 'vitest';
import { applyCare, createPet, decay, isOwned, loadPet, moodOf, PET_KEY, savePet, stageFor, wear } from './pet';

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
});
