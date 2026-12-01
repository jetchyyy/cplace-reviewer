import React from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, Flame, LogOut, Gift } from 'lucide-react';
import { BrandMark } from '../common/BrandMark';
import { APP_NAME } from '../../lib/brand';
import { useSession, initialsOf } from '../../lib/auth';
import { useTheme } from '../../hooks/useTheme';
import { proDaysLeft } from '../../lib/referral';

interface NavbarProps {

  streak?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ streak = 0 }) => {
  const { theme, toggleTheme } = useTheme();
  const { session, signOut } = useSession();
  const isPro = proDaysLeft(session?.proUntil) > 0;

  return (
    <header className="sticky top-0 z-40 flex shrink-0 items-center justify-between w-full h-[calc(3.5rem+env(safe-area-inset-top))] md:h-[calc(4rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors duration-200">
      {/* Mobile Toggle & Logo */}
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="md:hidden shrink-0"><BrandMark height={32} /></span>
        <span className="font-display font-semibold text-slate-700 dark:text-slate-200 hidden md:inline">
          {APP_NAME} <span className="font-medium text-slate-400">by ODC</span>
        </span>
        <span className="font-display font-semibold text-slate-700 dark:text-slate-200 md:hidden whitespace-nowrap max-[359px]:hidden">
          {APP_NAME}
        </span>
      </div>

      {/* Action Bars (Streak + Theme Toggle + User Info) */}
      <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
        {streak > 0 && (
          <div className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full whitespace-nowrap bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold text-xs select-none">
            <Flame className="w-4 h-4 fill-current text-amber-500" />
            <span>{streak}<span className="hidden sm:inline"> {streak === 1 ? 'Day' : 'Days'}</span></span>
          </div>
        )}

        {/* Refer & earn shortcut for Free users */}
        {session && !isPro && (
          <Link
            to="/refer"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full whitespace-nowrap bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 font-bold text-xs hover:bg-blue-100 dark:hover:bg-blue-950/50 transition-colors"
            aria-label="Get Pro free by inviting friends"
          >
            <Gift className="w-4 h-4" />
            <span className="hidden sm:inline">Get Pro free</span>
          </Link>
        )}

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200"
          aria-label="Toggle theme mode"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600" />
          )}
        </button>

        {/* Quick User Avatar */}
        <div className="flex items-center gap-2 pl-1.5 sm:pl-2 border-l border-slate-100 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-slate-900 text-xs font-bold font-display">
            {session ? initialsOf(session) : 'PH'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">
              {session?.name || 'Candidate CPA'}
            </p>
            {isPro ? (
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Pro</p>
            ) : (
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Batch 2026</p>
            )}
          </div>
          <button
            onClick={signOut}
            className="hidden md:inline-flex p-2 rounded-xl text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
export default Navbar;
