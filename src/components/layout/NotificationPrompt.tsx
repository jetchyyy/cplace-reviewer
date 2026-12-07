import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { Button } from '../common/Button';
import { ACTIVITY_KEY } from '../../lib/activity';
import { api } from '../../lib/api';
import { useSession } from '../../lib/auth';
import { enablePush, isPushOn, pushSupport, resumePush } from '../../lib/push';
import type { PushInfo } from '../../shared/push';

const ASKED_KEY = 'ceepa-push-asked';
const ASK_AGAIN_MS = 30 * 86_400_000;
/** Practice saves after every question, so only ask once they are back on one of these pages. */
const CALM_PAGES = ['/', '/play', '/subjects', '/analytics', '/mistakes', '/leaderboard'];

const askedRecently = () => {
  try {
    return Date.now() - Number(localStorage.getItem(ASKED_KEY) ?? 0) < ASK_AGAIN_MS;
  } catch {
    return true;
  }
};

/** "Turn on reminders", shown after a study session. "Not now" waits 30 days. */
const NotificationPrompt: React.FC = () => {
  const { session } = useSession();
  const { pathname } = useLocation();
  const userId = session?.userId;
  const studied = useRef(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [offers, setOffers] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId) resumePush(userId).catch(() => undefined);
  }, [userId]);

  useEffect(() => {
    const on = (e: Event) => {
      if ((e as CustomEvent<{ key?: string }>).detail?.key === ACTIVITY_KEY) studied.current = true;
    };
    window.addEventListener('local-storage-sync', on);
    return () => window.removeEventListener('local-storage-sync', on);
  }, []);

  useEffect(() => {
    if (!studied.current || !userId || !CALM_PAGES.includes(pathname)) return;
    studied.current = false;
    if (pushSupport() !== 'ok' || isPushOn(userId) || askedRecently()) return;
    api<PushInfo>('/api/push').then((r) => setPublicKey(r.publicKey)).catch(() => undefined);
  }, [pathname, userId]);

  const close = () => {
    setPublicKey(null);
    setError(null);
    try {
      localStorage.setItem(ASKED_KEY, String(Date.now()));
    } catch {
      /* storage blocked */
    }
  };

  const turnOn = async () => {
    if (!userId || !publicKey) return;
    setBusy(true);
    setError(null);
    try {
      await enablePush(userId, publicKey, offers);
      close();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {publicKey && (
        <motion.div
          role="dialog"
          aria-labelledby="push-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="fixed z-50 left-4 right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:left-auto md:right-6 md:bottom-6 md:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-4"
        >
          <div className="flex items-start gap-3">
            <Bell className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p id="push-title" className="font-bold text-slate-900 dark:text-slate-50">Keep your streak going?</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                We&rsquo;ll remind you at 7 PM if you haven&rsquo;t reviewed, and tell you when a payment is checked.
              </p>
            </div>
            <button type="button" onClick={close} aria-label="Close" className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>
          <label className="flex items-center gap-2.5 mt-3 text-sm text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={offers} onChange={(e) => setOffers(e.target.checked)} className="w-4 h-4 accent-blue-500" />
            Also send me news and Pro offers
          </label>
          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>}
          <div className="flex gap-2 mt-4">
            <Button variant="secondary" size="sm" fullWidth onClick={close}>Not now</Button>
            <Button variant="accent" size="sm" fullWidth onClick={turnOn} disabled={busy}>{busy ? 'Turning on…' : 'Turn on reminders'}</Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotificationPrompt;
