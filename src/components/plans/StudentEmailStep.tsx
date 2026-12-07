import React, { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { Button } from '../common/Button';
import { inputClass } from '../auth/styles';
import { api } from '../../lib/api';
import { resizeImageToDataUrl } from '../../lib/imageDataUrl';
import { cn } from '../../lib/utils';
import { isSchoolEmail, STUDENT_PROOF_MAX_CHARS } from '../../shared/billing';

interface StudentEmailStepProps {
  /** Code from the email's button, filled in ready to confirm. */
  initialCode?: string | null;
  onVerified: (email: string) => void;
  onProofSelected: (dataUrl: string) => void;
}

/** Confirms student status via a 6-digit school email code or a school ID / enrollment proof photo. */
export const StudentEmailStep: React.FC<StudentEmailStepProps> = ({ initialCode, onVerified, onProofSelected }) => {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(initialCode ?? '');
  const [step, setStep] = useState<'email' | 'code' | 'proof'>(initialCode ? 'code' : 'email');
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const go = (next: 'email' | 'code' | 'proof') => {
    setStep(next);
    setCode('');
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'proof') {
      if (!proofPreview) return setError('Upload a photo of your school ID or enrollment form first.');
      onProofSelected(proofPreview);
      return;
    }

    const address = email.trim().toLowerCase();
    if (step === 'email' && !isSchoolEmail(address)) {
      return setError('Use your school email (e.g. .edu.ph, .edu, or @phinmaed.com), or verify with your school ID below.');
    }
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

  const onFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file, {
        maxDim: 1000,
        maxChars: STUDENT_PROOF_MAX_CHARS,
        label: 'school ID photo',
      });
      setProofPreview(dataUrl);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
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
            : step === 'code'
              ? `Enter the code we sent to ${email.trim() || 'your school email'}. Check spam if you don’t see it.`
              : 'Upload a clear photo of your school ID or current enrollment form (COR). We’ll check it when we verify your payment.'}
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
            placeholder="you@school.edu.ph or @phinmaed.com"
            autoComplete="email"
            disabled={busy}
          />
        </label>
      ) : step === 'code' ? (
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
      ) : (
        <div key="proof" className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={onFileSelect}
            className="sr-only"
            id="student-proof-input"
            disabled={busy}
          />
          {proofPreview ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50 p-3 space-y-2.5">
              <img
                src={proofPreview}
                alt="Uploaded school ID or enrollment proof"
                className="w-full max-h-52 object-contain rounded-xl bg-white dark:bg-slate-900"
              />
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={busy}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {busy ? 'Preparing…' : 'Choose a different photo'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              className="w-full rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-slate-50/60 dark:bg-slate-950/40 px-4 py-6 text-center transition-colors"
            >
              <ImagePlus className="w-7 h-7 mx-auto text-slate-400 dark:text-slate-500 mb-2" />
              <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                {busy ? 'Preparing photo…' : 'Upload school ID or enrollment form'}
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                PNG, JPG, or WebP
              </span>
            </button>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <Button type="submit" variant="accent" size="lg" fullWidth disabled={busy || (step === 'proof' && !proofPreview)}>
        {step === 'email'
          ? busy
            ? 'Sending…'
            : 'Send code'
          : step === 'code'
            ? busy
              ? 'Checking…'
              : 'Confirm'
            : 'Continue to payment'}
      </Button>

      <div className="flex flex-col items-center gap-1 pt-0.5">
        {step !== 'proof' && (
          /* Phones may reload the app while the student is in their mail app, so the code step can be reopened. */
          <button
            type="button"
            onClick={() => go(step === 'email' ? 'code' : 'email')}
            disabled={busy}
            className="py-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            {step === 'email' ? 'I already have a code' : 'Change email or send a new code'}
          </button>
        )}
        <button
          type="button"
          onClick={() => go(step === 'proof' ? 'email' : 'proof')}
          disabled={busy}
          className="py-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline"
        >
          {step === 'proof' ? 'Use a school email instead' : 'No school email? Upload your school ID instead'}
        </button>
      </div>
    </form>
  );
};
