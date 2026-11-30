import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Flag, X } from 'lucide-react';
import { api } from '../../lib/api';
import { friendlyAuthError } from '../../lib/auth';
import { cn } from '../../lib/utils';

const REASONS = [
  { value: 'wrong-answer', label: 'The answer key looks wrong' },
  { value: 'outdated', label: 'Outdated law or standard' },
  { value: 'unclear', label: 'Confusing or unclear' },
  { value: 'typo', label: 'Typo or formatting' },
  { value: 'other', label: 'Something else' },
] as const;

/** Small "Report a problem" link under a question; opens a bottom sheet with tap reasons. */
export const ReportQuestion: React.FC<{ questionId: string; className?: string }> = ({ questionId, className }) => {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setOpen(false);
    setTimeout(() => {
      setReason(null);
      setNote('');
      setError(null);
    }, 250);
  };

  const send = async () => {
    if (!reason) return setError('Pick a reason.');
    setBusy(true);
    try {
      await api('/api/reports', { body: { questionId, reason, note: note.trim() || undefined } });
      setSent(true);
      close();
    } catch (err) {
      setError(friendlyAuthError((err as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => !sent && setOpen(true)}
        disabled={sent}
        className={cn('inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 disabled:text-green-600', className)}
      >
        {sent ? <Check className="w-3.5 h-3.5" /> : <Flag className="w-3.5 h-3.5" />}
        {sent ? 'Reported. Thank you!' : 'Report a problem'}
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/60" onClick={close} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="report-title"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 id="report-title" className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">What&rsquo;s wrong with this question?</h2>
                <button type="button" onClick={close} aria-label="Close" className="p-2 -mr-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid gap-2" role="radiogroup">
                {REASONS.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    role="radio"
                    aria-checked={reason === r.value}
                    onClick={() => { setReason(r.value); setError(null); }}
                    className={cn(
                      'text-left min-h-12 px-4 rounded-xl border-2 text-sm font-medium transition-colors',
                      reason === r.value ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-slate-900 dark:text-slate-50' : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200',
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                rows={2}
                placeholder="Add details (optional), e.g. the correct answer under RR 12-2026"
                className="mt-3 w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-base text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>}
              <button
                type="button"
                onClick={send}
                disabled={busy}
                className="mt-4 w-full h-12 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 font-semibold active:scale-[0.98] transition disabled:opacity-60"
              >
                {busy ? 'Sending…' : 'Send report'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ReportQuestion;
