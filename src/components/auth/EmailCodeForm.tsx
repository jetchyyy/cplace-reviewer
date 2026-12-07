import React, { useState } from 'react';
import { Button } from '../common/Button';
import { inputClass } from './styles';
import { api } from '../../lib/api';
import { authErrorText } from '../../lib/auth';
import { cn } from '../../lib/utils';

/**
 * Enter the code from a confirm or login email. The email also has a link, but on a phone
 * that opens the browser, so people using the installed app need the code.
 */
export const EmailCodeForm: React.FC<{ email: string; onVerified: () => Promise<void> | void }> = ({ email, onVerified }) => {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await work();
    } catch (err) {
      setError(authErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) return setError('Enter the code from the email.');
    void run(async () => {
      await api('/api/auth/verify', { body: { email, code } });
      await onVerified();
    });
  };

  const resend = () =>
    run(async () => {
      await api('/api/auth/code', { body: { email } });
      setCode('');
      setNotice('New code sent.');
    });

  return (
    <form onSubmit={submit} noValidate className="space-y-4 text-left">
      <label className="block">
        <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Code from the email</span>
        <input
          className={cn(inputClass, 'tabular-nums tracking-widest')}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, '').slice(0, 10));
            setError(null);
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {notice && <p role="status" className="text-sm text-green-700 dark:text-green-400">{notice}</p>}
      <Button type="submit" variant="accent" size="lg" fullWidth disabled={busy}>
        {busy ? 'One moment…' : 'Continue'}
      </Button>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Nothing yet? Check spam, or{' '}
        <button type="button" onClick={resend} disabled={busy} className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
          send a new code
        </button>
      </p>
    </form>
  );
};
