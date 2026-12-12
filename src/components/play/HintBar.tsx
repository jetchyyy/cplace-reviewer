import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Scissors, SplitSquareHorizontal } from 'lucide-react';
import { CoinIcon } from './CoinIcon';
import { HINTS } from '../../game/coins';
import type { ChoiceHintId, ChoiceHints } from '../../hooks/useChoiceHints';
import { cn } from '../../lib/utils';

/** Coin balance chip in a game HUD style, for game headers and quiz toolbars. Pops when the balance changes. */
export const CoinBalance: React.FC<{ coins: number; className?: string }> = ({ coins, className }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-slate-800 to-slate-950 py-0.5 pl-0.5 pr-3 text-sm font-extrabold tabular-nums text-amber-300 shadow-sm ring-2 ring-amber-400/70',
      className,
    )}
    aria-label={`${coins} coins`}
  >
    <CoinIcon className="w-6 h-6 drop-shadow" />
    <motion.span key={coins} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>
      {coins.toLocaleString()}
    </motion.span>
  </span>
);

const ICONS: Record<ChoiceHintId, React.ElementType> = { removeOne: Scissors, fiftyFifty: SplitSquareHorizontal, clue: Lightbulb };

/**
 * Hint buttons for a multiple-choice question. Pair with useChoiceHints, hide `removed`
 * options, and render `clue` when `hints.clueShown`.
 */
export const HintBar: React.FC<{
  hints: ChoiceHints;
  /** Topic and reference shown by the clue hint. Omit to hide the clue button. */
  clue?: string;
  disabled?: boolean;
  className?: string;
}> = ({ hints, clue, disabled, className }) => {
  const ids: ChoiceHintId[] = clue ? ['removeOne', 'fiftyFifty', 'clue'] : ['removeOne', 'fiftyFifty'];
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Hints">
        <CoinBalance coins={hints.coins} />
        {ids.map((id) => {
          const Icon = ICONS[id];
          const affordable = hints.coins >= HINTS[id].price;
          return (
            <button
              key={id}
              type="button"
              onClick={() => hints.buy(id)}
              disabled={disabled || !hints.canBuy(id)}
              title={affordable ? undefined : `Needs ${HINTS[id].price} coins. Answer questions to earn more.`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Icon className="w-3.5 h-3.5" aria-hidden />
              {HINTS[id].label}
              <span className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400">
                <CoinIcon className="w-3.5 h-3.5" />
                {HINTS[id].price}
              </span>
            </button>
          );
        })}
      </div>
      {clue && hints.clueShown && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <Lightbulb className="inline w-4 h-4 mr-1 -mt-0.5" aria-hidden />
          {clue}
        </p>
      )}
    </div>
  );
};

export default HintBar;
