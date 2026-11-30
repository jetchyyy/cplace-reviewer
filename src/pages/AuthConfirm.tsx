import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthShell } from '../components/auth/AuthShell';
import { api } from '../lib/api';
import { useSession } from '../lib/auth';

type EmailOtpType = 'signup' | 'email' | 'recovery' | 'invite' | 'magiclink' | 'email_change';

const TYPES: EmailOtpType[] = ['signup', 'email', 'recovery', 'invite', 'magiclink', 'email_change'];

/**
 * Target of the links in Supabase's emails (see supabase/README.md for the templates).
 * Verifying the token here works in any browser, including the one Gmail opens on a
 * phone, unlike the default link which needs the browser the user signed up in.
 */
export const AuthConfirm: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { refresh } = useSession();
  const [failed, setFailed] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // React StrictMode runs effects twice in dev; a token works once
    ran.current = true;
    const tokenHash = params.get('token_hash');
    const type = params.get('type') as EmailOtpType | null;
    if (!tokenHash || !type || !TYPES.includes(type)) {
      setFailed(true);
      return;
    }
    api('/api/auth/verify', { body: { tokenHash, type } })
      .then(() => refresh())
      .then(() => navigate(type === 'recovery' ? '/reset-password' : '/', { replace: true }))
      .catch(() => setFailed(true));
  }, [params, navigate, refresh]);

  return (
    <AuthShell panelTitle="Almost there." backTo="/login">
      <div className="flex-1 flex items-center justify-center py-10 text-center">
        {failed ? (
          <div className="max-w-sm">
            <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-slate-50">This link didn&rsquo;t work</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">It may have expired or already been used. Try logging in, or ask for a new link.</p>
            <div className="flex justify-center gap-4 mt-6 font-semibold">
              <Link to="/login" className="text-blue-600 dark:text-blue-400 hover:underline">Log in</Link>
              <Link to="/forgot-password" className="text-blue-600 dark:text-blue-400 hover:underline">Reset password</Link>
            </div>
          </div>
        ) : (
          <div role="status" className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 rounded-full border-[3px] border-slate-200 dark:border-slate-800 border-t-blue-500 animate-spin" />
            <p className="text-slate-500 dark:text-slate-400">Confirming…</p>
          </div>
        )}
      </div>
    </AuthShell>
  );
};

export default AuthConfirm;
