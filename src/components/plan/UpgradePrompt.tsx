import React, { useCallback, useEffect, useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Crown, Gift, Sparkles, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface UpgradePromptProps {
  variant?: 'inline' | 'modal';
  title: string;
  /** One-sentence explanation of the limit. */
  message: string;
  /** Called when closing the modal variant; defaults to navigating back to Home. */
  onClose?: () => void;
  closeLabel?: string;
  className?: string;
}

const actionBase =
  'inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold text-center transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900';

/**
 * Explains a Free-plan limit with two equal-weight paths to Pro:
 * inviting friends for free Pro days (/refer) or viewing Pro plans (/plans).
 */
export const UpgradePrompt: React.FC<UpgradePromptProps> = ({
  variant = 'inline',
  title,
  message,
  onClose,
  closeLabel = 'Back to Home',
  className,
}) => {
  const navigate = useNavigate();
  const titleId = useId();
  const descId = useId();

  const handleClose = useCallback(() => {
    if (onClose) onClose();
    else navigate('/');
  }, [onClose, navigate]);

  useEffect(() => {
    if (variant !== 'modal') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [variant, handleClose]);

  const cardBody = (
    <div
      className={cn(
        'relative rounded-2xl bg-white dark:bg-slate-900 border border-blue-500/25 dark:border-blue-500/25 shadow-sm p-6',
        variant === 'modal' && 'w-full max-w-lg shadow-2xl p-6 md:p-8',
        className,
      )}
    >
      {variant === 'modal' && (
        <button
          type="button"
          onClick={handleClose}
          aria-label={closeLabel}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <X className="w-5 h-5" aria-hidden />
        </button>
      )}

      <div className="flex items-start gap-3.5 pr-8">
        <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 id={titleId} className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 leading-snug">
            {title}
          </h3>
          <p id={descId} className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
            {message}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to="/refer"
          className={cn(actionBase, 'bg-blue-500 hover:bg-blue-400 text-slate-900')}
        >
          <Gift className="w-4 h-4 shrink-0" aria-hidden />
          <span>Invite friends, get Pro free</span>
        </Link>
        <Link
          to="/plans"
          className={cn(
            actionBase,
            'bg-slate-900 hover:bg-slate-800 text-slate-50 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900',
          )}
        >
          <Crown className="w-4 h-4 shrink-0" aria-hidden />
          <span>See Pro plans</span>
        </Link>
      </div>

      {variant === 'modal' && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={handleClose}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            {closeLabel}
          </button>
        </div>
      )}
    </div>
  );

  if (variant === 'modal') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      >
        {cardBody}
      </div>
    );
  }

  return cardBody;
};

export default UpgradePrompt;
