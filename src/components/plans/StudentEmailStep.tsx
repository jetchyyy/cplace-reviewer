import React, { useState } from 'react';
import { Button } from '../common/Button';
import { inputClass } from '../auth/styles';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';
import { SCHOOL_EMAIL_RE } from '../../shared/billing';

/** Confirms a school email with a 6-digit code. Shown before the payment step of the student plan. */
export const StudentEmailStep: React.FC<{ onVerified: (email: string) => void }> = ({ onVerified }) => {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = (next: 'email' | 'code') => {
    setStep(next);
    setCode('');
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (step === 'email' && !SCHOOL_EMAIL_RE.test(address)) return setError('Use your school email. It ends in .edu.ph or .edu.');
    if (step === 'code' && code.length !== 6) return setError('Enter the 6-digit code.');
    setBusy(true);
    setError(null);
    try {
      if (step === 'email') {
        await api('/api/student/code', { body: { email: address } });
        go('code');
      } else {
        const res = await api<{ email: string }>('/api/student/confirm', { body: { code } });
        onVerified(res.email);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Confirm you&rsquo;re a student</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {step === 'email'
            ? 'We’ll send a code to your school email. You keep logging in the way you do now.'
            : `Enter the code we sent to ${email.trim() || 'your school email'}. Check spam if you don’t see it.`}
        </p>
      </div>

      {step === 'email' ? (
        <label key="email" className="block">
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">School email</span>
          <input
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            maxLength={200}
            placeholder="you@school.edu.ph"
            autoComplete="email"
            disabled={busy}
          />
        </label>
      ) : (
        <label key="code" className="block">
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">6-digit code</span>
          <input
            className={cn(inputClass, 'tabular-nums tracking-widest')}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
              setError(null);
            }}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            disabled={busy}
          />
        </label>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <Button type="submit" variant="accent" size="lg" fullWidth disabled={busy}>
        {step === 'email' ? (busy ? 'Sending…' : 'Send code') : busy ? 'Checking…' : 'Confirm'}
      </Button>
      {/* Phones may reload the app while the student is in their mail app, so the code step can be reopened. */}
      <button
        type="button"
        onClick={() => go(step === 'email' ? 'code' : 'email')}
        disabled={busy}
        className="block mx-auto py-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
      >
        {step === 'email' ? 'I already have a code' : 'Change email or send a new code'}
      </button>
    </form>
  );
};
