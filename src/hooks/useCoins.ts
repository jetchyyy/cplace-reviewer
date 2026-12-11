import { useCallback, useEffect } from 'react';
import { PRO_DAILY_COIN_BONUS } from '../game/coins';
import { claimDailyCoinBonus, spendCoins } from '../game/store';
import { useIsPro } from '../lib/plan';
import { useGameProgress } from './useGameProgress';

/** Live coin balance, a spend function for hints, and the Pro daily bonus (claimed on first use each day). */
export function useCoins(): { coins: number; spend: (amount: number) => boolean } {
  const { progress } = useGameProgress();
  const isPro = useIsPro();

  useEffect(() => {
    if (isPro) claimDailyCoinBonus(PRO_DAILY_COIN_BONUS);
  }, [isPro]);

  const spend = useCallback((amount: number) => spendCoins(amount) !== null, []);
  return { coins: progress.coins, spend };
}

export default useCoins;
