import { useCallback, useEffect, useState } from 'react';
import { HINTS, pickChoicesToRemove, removableChoices } from '../game/coins';
import { useCoins } from './useCoins';

export type ChoiceHintId = 'removeOne' | 'fiftyFifty' | 'clue';

export interface ChoiceHints {
  coins: number;
  /** Option indices hidden by hints for the current question. */
  removed: ReadonlySet<number>;
  clueShown: boolean;
  /** Hints bought on this question (for reviews and badges). */
  used: ChoiceHintId[];
  canBuy(id: ChoiceHintId): boolean;
  buy(id: ChoiceHintId): boolean;
}

/**
 * Hint state for one multiple-choice question. Resets whenever `questionKey` changes.
 * `answer` is the index of the correct option in the order the options are SHOWN.
 */
export function useChoiceHints(questionKey: string, optionCount: number, answer: number, hasClue = true): ChoiceHints {
  const { coins, spend } = useCoins();
  const [removed, setRemoved] = useState<Set<number>>(new Set());
  const [clueShown, setClueShown] = useState(false);
  const [used, setUsed] = useState<ChoiceHintId[]>([]);

  useEffect(() => {
    setRemoved(new Set());
    setClueShown(false);
    setUsed([]);
  }, [questionKey]);

  const canBuy = useCallback(
    (id: ChoiceHintId) => {
      if (coins < HINTS[id].price) return false;
      if (id === 'clue') return hasClue && !clueShown;
      // a removal must leave at least one wrong choice
      return removableChoices(optionCount, answer, removed).length > 1;
    },
    [coins, hasClue, clueShown, optionCount, answer, removed],
  );

  const buy = useCallback(
    (id: ChoiceHintId) => {
      if (!canBuy(id) || !spend(HINTS[id].price)) return false;
      if (id === 'clue') setClueShown(true);
      else {
        const picks = pickChoicesToRemove(optionCount, answer, removed, id === 'fiftyFifty' ? 2 : 1);
        setRemoved((r) => new Set([...r, ...picks]));
      }
      setUsed((u) => [...u, id]);
      return true;
    },
    [canBuy, spend, optionCount, answer, removed],
  );

  return { coins, removed, clueShown, used, canBuy, buy };
}

export default useChoiceHints;
