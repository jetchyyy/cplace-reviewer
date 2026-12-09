import { useCallback, useEffect, useState } from 'react';
import { decay, loadPet, PET_CHANGE_EVENT, PET_KEY, savePet, type PetState } from '../game/pet';

/** Key for whether the Study Buddy follows the player around the app ('off' hides it). */
export const PET_ROAM_KEY = 'cpa-pet-roam';
export const PET_ROAM_EVENT = 'cpa-pet-roam-change';

function storage(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

function read(): PetState | null {
  const s = storage();
  const p = s ? loadPet(s) : null;
  return p ? decay(p) : null;
}

/** The player's pet, kept live across pages and tabs, with stats drifting each minute. */
export function usePet(): { pet: PetState | null; save: (next: PetState) => void } {
  const [pet, setPet] = useState<PetState | null>(read);

  useEffect(() => {
    const onChange = (e: Event) => setPet((e as CustomEvent<PetState>).detail);
    const onStorage = (e: StorageEvent) => {
      if (e.key === PET_KEY) setPet(read());
    };
    const tick = window.setInterval(() => setPet((p) => (p ? decay(p) : p)), 60_000);
    window.addEventListener(PET_CHANGE_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener(PET_CHANGE_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const save = useCallback((next: PetState) => {
    const s = storage();
    if (s) savePet(s, next);
    else setPet(next);
  }, []);

  return { pet, save };
}

function readRoam(): boolean {
  try {
    return localStorage.getItem(PET_ROAM_KEY) !== 'off';
  } catch {
    return true;
  }
}

/** Whether the pet roams the app, shared between the pet page toggle and the floating buddy. */
export function usePetRoam(): [boolean, (on: boolean) => void] {
  const [roam, setRoam] = useState(readRoam);
  useEffect(() => {
    const sync = () => setRoam(readRoam());
    window.addEventListener(PET_ROAM_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PET_ROAM_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const set = useCallback((on: boolean) => {
    try {
      localStorage.setItem(PET_ROAM_KEY, on ? 'on' : 'off');
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(PET_ROAM_EVENT));
  }, []);
  return [roam, set];
}
