import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';

/** Asked once per page load: is Google sign-in switched on in Supabase? */
let googleCheck: Promise<boolean> | null = null;
const isGoogleEnabled = () =>
  (googleCheck ??= api<{ google: boolean }>('/api/auth/providers')
    .then((r) => r.google)
    .catch(() => false));

/**
 * "Continue with Google" plus the "or use email" divider. Renders nothing until
 * Google is switched on in Supabase, so nobody lands on a provider error.
 * The Worker starts the sign-in and handles the callback, so it is a plain page
 * navigation. `beforeRedirect` runs first (e.g. to keep onboarding answers).
 */
export const GoogleSignIn: React.FC<{ beforeRedirect?: () => void; disabled?: boolean; below?: boolean }> = ({ beforeRedirect, disabled, below }) => {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    void isGoogleEnabled().then((on) => alive && setEnabled(on));
    return () => {
      alive = false;
    };
  }, []);

  if (!enabled) return null;

  const go = () => {
    setBusy(true);
    beforeRedirect?.();
    window.location.assign('/api/auth/google');
  };

  // "or" divider: after the button when Google comes first, before it when it sits below the email form.
  const divider = (
    <div className="flex items-center gap-3 my-6 text-xs font-medium text-slate-400">
      <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      {below ? 'or' : 'or use email'}
      <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
    </div>
  );

  return (
    <>
      {below && divider}
      <button
        type="button"
        onClick={go}
        disabled={busy || disabled}
        className="w-full h-13 inline-flex items-center justify-center gap-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-semibold text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 active:scale-[0.98] transition disabled:opacity-60"
      >
        <svg aria-hidden viewBox="0 0 48 48" className="w-5 h-5">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        {busy ? 'Opening Google…' : 'Continue with Google'}
      </button>
      {!below && divider}
    </>
  );
};

export default GoogleSignIn;
