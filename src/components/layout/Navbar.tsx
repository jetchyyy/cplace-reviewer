import React from 'react';
import { Menu, Sun, Moon, Flame, Award, BookOpen } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

interface NavbarProps {
  onMenuClick: () => void;
  streak?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick, streak = 0 }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 flex shrink-0 items-center justify-between w-full h-[calc(4rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] px-4 md:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors duration-200">
      {/* Mobile Toggle & Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 md:hidden transition-colors"
          aria-label="Toggle navigation drawer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-display font-semibold text-slate-700 dark:text-slate-200 hidden md:inline">
          Board Exam Review Portal
        </span>
        <span className="font-display font-semibold text-slate-700 dark:text-slate-200 md:hidden">
          CPALE Review
        </span>
      </div>

      {/* Action Bars (Streak + Theme Toggle + User Info) */}
      <div className="flex items-center gap-4">
        {streak > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold text-xs select-none">
            <Flame className="w-4 h-4 fill-current text-amber-500" />
            <span>{streak} Days</span>
          </div>
        )}

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200"
          aria-label="Toggle theme mode"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600" />
          )}
        </button>

        {/* Quick User Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-100 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-slate-900 text-xs font-bold font-display">
            PH
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">
              Candidate CPA
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Batch 2026</p>
          </div>
        </div>
      </div>
    </header>
  );
};
export default Navbar;
