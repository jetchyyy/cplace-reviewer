import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Trophy, Users, X } from 'lucide-react';
import { Button } from '../common/Button';
import { SPOTLIGHT_MIN_QUESTIONS, markSpotlightSeen, spotlightSeen, totalAnswered } from './promo';

/**
 * One-time "New: invite friends, earn Pro" announcement. Shown once per device on Home,
 * a few seconds after load, to people who have answered at least 10 questions.
 */
export const ReferralSpotlight: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname !== '/' || spotlightSeen() || totalAnswered() < SPOTLIGHT_MIN_QUESTIONS) return;
    const t = window.setTimeout(() => {
      markSpotlightSeen();
      setOpen(true);
    }, 3000);
    return () => window.clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = () => {
    setOpen(false);
    navigate('/refer');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ref-spotlight-title"
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 md:p-8 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] sm:pb-8"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              <Gift className="w-4 h-4" /> New
            </span>
            <h2 id="ref-spotlight-title" className="font-display font-extrabold text-2xl text-slate-900 dark:text-slate-50 mt-2">
              Invite friends, earn Pro free
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex gap-3">
                <Users className="w-5 h-5 shrink-0 text-blue-500" />
                <span>Share your link. When a friend joins and answers 20 questions, you <b>both</b> get 7 days of Pro.</span>
              </li>
              <li className="flex gap-3">
                <Trophy className="w-5 h-5 shrink-0 text-blue-500" />
                <span>Bonus days at 3, 5 and 10 friends. Ten friends earns you a whole review season.</span>
              </li>
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Button variant="accent" size="lg" fullWidth onClick={go}>
                Get my invite link
              </Button>
              <Button variant="ghost" size="lg" fullWidth onClick={() => setOpen(false)}>
                Maybe later
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ReferralSpotlight;
