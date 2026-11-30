import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { inputClass } from '../components/auth/styles';
import { Button } from '../components/common/Button';
import { friendlyAuthError, useSession } from '../lib/auth';
import { api } from '../lib/api';

/** Landing page for the email reset link: the link signs the user in, then they choose a new password. */
export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { status } = useSession();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters.');
    setBusy(true);
    try {
      await api('/api/auth/password', { body: { password } });
      navigate('/', { replace: true });
    } catch (err) {
      setError(friendlyAuthError((err as Error).message));
    } finally {
      setBusy(false);
    }
  };

  const linkInvalid = status === 'signed-out';

  return (
    <AuthShell panelTitle="Fresh start. Same progress." backTo="/login">
      <div className="flex-1 flex items-center justify-center py-10">
        <div className="w-full max-w-sm">
          <h1 className="font-display font-bold text-3xl text-slate-900 dark:text-slate-50 tracking-tight">Set a new password</h1>
          {linkInvalid ? (
            <p className="text-slate-500 dark:text-slate-400 mt-3">
              This link has expired or was already used.{' '}
              <Link to="/forgot-password" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Send a new one
              </Link>
            </p>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-4 mt-8">
              <label className="block">
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">New password</span>
                <div className="relative">
                  <input
                    className={`${inputClass} pr-12`}
                    type={show ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(null); }}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    aria-label={show ? 'Hide password' : 'Show password'}
                  >
                    {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </label>
              {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
              <Button type="submit" variant="accent" size="lg" fullWidth disabled={busy || status === 'loading'}>
                {busy ? 'Saving…' : 'Save password'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </AuthShell>
  );
};

export default ResetPassword;
