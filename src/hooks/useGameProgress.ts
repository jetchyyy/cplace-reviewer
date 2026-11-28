import { useCallback, useEffect, useState } from 'react';
import type { GameEvent } from '../game/missions';
import { PROGRESS_KEY, type GameProgress } from '../game/progress';
import { readProgress, recordEvents, SYNC_EVENT, type RecordResult } from '../game/store';

/** Live view of the player's XP, missions and badges, shared across components and tabs. */
export function useGameProgress(): { progress: GameProgress; record: (event: GameEvent) => RecordResult } {
  const [progress, setProgress] = useState<GameProgress>(() => readProgress());

  useEffect(() => {
    // persist today's missions if they were just generated
    recordEvents([]);
    const onSync = (e: Event) => {
      const { key, value } = (e as CustomEvent<{ key: string; value: GameProgress }>).detail;
      if (key === PROGRESS_KEY) setProgress(value);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === PROGRESS_KEY) setProgress(readProgress());
    };
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const record = useCallback((event: GameEvent) => {
    const result = recordEvents([event]);
    setProgress(result.progress);
    return result;
  }, []);

  return { progress, record };
}

export default useGameProgress;
