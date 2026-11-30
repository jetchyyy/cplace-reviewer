import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * Required "I agree" checkbox for the Terms and the Data Privacy Policy.
 * The links open in a new tab so the sign-up answers aren't lost.
 */
export const TermsConsent: React.FC<{ checked: boolean; onChange: (v: boolean) => void }> = ({ checked, onChange }) => (
  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 mb-6">
    <label className="flex items-start gap-3 cursor-pointer">
      <input type="checkbox" className="sr-only peer" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className={cn(
          'mt-0.5 w-6 h-6 shrink-0 rounded-md border-2 flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500',
          checked ? 'bg-blue-500 border-blue-500' : 'border-slate-300 dark:border-slate-600',
        )}
      >
        {checked && <Check className="w-4 h-4 text-slate-900" strokeWidth={3} />}
      </span>
      <span className="text-sm text-slate-700 dark:text-slate-200 leading-snug">
        I agree to the{' '}
        <a href="/terms" target="_blank" rel="noopener" className="font-semibold text-blue-600 dark:text-blue-400 underline">
          Terms &amp; Conditions
        </a>{' '}
        and the{' '}
        <a href="/privacy" target="_blank" rel="noopener" className="font-semibold text-blue-600 dark:text-blue-400 underline">
          Data Privacy Policy
        </a>
        .
      </span>
    </label>
    <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 ml-9">
      Under 18? Read them with a parent or guardian. By continuing, you confirm they agree.
    </p>
  </div>
);

export default TermsConsent;
