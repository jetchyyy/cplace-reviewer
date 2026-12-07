import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { EMAIL_RE, inputClass } from '../components/auth/styles';
import { Button } from '../components/common/Button';
import { authErrorText } from '../lib/auth';
import { api } from '../lib/api';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const addr = email.trim();
    if (!EMAIL_RE.test(addr)) return setError('Enter a valid email address.');
    setBusy(true);
    try {
      await api('/api/auth/forgot', { body: { email: addr } });
      setSent(true); // shown whether or not the email has an account, so accounts can't be probed
    } catch (err) {
      setError(authErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell panelTitle="Locked out? Happens to the best of us." backTo="/login">
      <div className="flex-1 flex items-center justify-center py-10">
        <div className="w-full max-w-sm">
          {sent ? (
            <div className="text-center">
              <MailCheck className="w-12 h-12 mx-auto text-blue-500" />
              <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-slate-50 mt-4">Check your email</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2">
                If <span className="font-semibold text-slate-700 dark:text-slate-200">{email.trim()}</span> has an account, a reset link is on its way.
              </p>
              <Link to="/login" className="inline-block mt-8 font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Back to log in
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-slate-50 tracking-tight">Reset password</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 mb-8">We&rsquo;ll email you a link to set a new one. No password yet? This sets your first.</p>
              <form onSubmit={onSubmit} noValidate className="space-y-4">
                <label className="block">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Email</span>
                  <input
                    className={inputClass}
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(null); }}
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                  />
                </label>
                {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                <Button type="submit" variant="accent" size="lg" fullWidth disabled={busy}>
                  {busy ? 'Sending…' : 'Send reset link'}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </AuthShell>
  );
};

export default ForgotPassword;
