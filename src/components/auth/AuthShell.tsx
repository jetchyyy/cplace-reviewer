import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandMark } from '../common/BrandMark';
import { Ody } from '../common/Ody';
import { GreekKey, MeanderField } from '../common/Greek';
import { useTheme } from '../../hooks/useTheme';
import { APP_NAME } from '../../lib/brand';

interface AuthShellProps {
  /** Big line on the desktop panel. */
  panelTitle: React.ReactNode;
  /** Where the back arrow goes; null hides it (the page renders its own). */
  backTo?: string | null;
  children: React.ReactNode;
}

/**
 * Login / sign-up frame. Desktop: navy Greek panel on the left, form on the right.
 * Phone: a short navy Greek banner on top with the form below.
 */
export const AuthShell: React.FC<AuthShellProps> = ({ panelTitle, backTo = '/welcome', children }) => {
  useTheme();
  return (
    <div className="min-h-dvh w-full grid lg:grid-cols-2 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      {/* Desktop brand panel */}
      <aside className="relative overflow-hidden hidden lg:flex flex-col justify-between bg-navy text-warm-white p-12">
        <MeanderField className="text-white/[0.045]" />
        <BrandMark height={40} reverse className="relative" />
        <div className="relative">
          <Ody expression="happy" size={140} panel className="inline-flex mb-8" />
          <h2 className="font-display font-bold text-4xl leading-tight tracking-tight max-w-md">{panelTitle}</h2>
        </div>
        <div className="relative space-y-4">
          <GreekKey trigger="mount" delay={0.3} height={16} className="text-blue-500/70" />
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} {APP_NAME} by ODC ·{' '}
            <Link to="/terms" className="hover:text-white">Terms</Link> ·{' '}
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
          </p>
        </div>
      </aside>

      <div className="flex flex-col min-h-dvh lg:min-h-0">
        {/* Phone banner */}
        <header className="lg:hidden relative overflow-hidden bg-navy text-warm-white pt-[env(safe-area-inset-top)]">
          <MeanderField className="text-white/[0.05]" size={28} />
          <div className="relative flex items-center justify-between h-16 px-4">
            {backTo ? (
              <Link to={backTo} aria-label="Back" className="p-2 -ml-2 rounded-xl text-mist hover:bg-white/10">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            ) : (
              <span className="w-9" />
            )}
            <span className="flex items-center gap-2">
              <BrandMark height={32} reverse />
              <span className="font-display font-bold">{APP_NAME}</span>
            </span>
            <span className="w-9" />
          </div>
          <GreekKey trigger="mount" delay={0.2} height={12} className="relative text-blue-500" />
        </header>

        {/* Desktop back link */}
        {backTo && (
          <Link
            to={backTo}
            className="hidden lg:inline-flex items-center gap-2 m-8 mb-0 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white w-fit"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        )}

        <main className="flex-1 flex flex-col px-4 sm:px-8 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">{children}</main>
      </div>
    </div>
  );
};

export default AuthShell;
