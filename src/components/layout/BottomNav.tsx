import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Gamepad2, BookOpen, Award, Menu } from 'lucide-react';
import { cn } from '../../lib/utils';

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/play', label: 'Play', icon: Gamepad2, end: false },
  { to: '/subjects', label: 'Subjects', icon: BookOpen, end: false },
  { to: '/flashcards', label: 'Cards', icon: Award, end: false },
];

const tab = 'flex-1 flex flex-col items-center justify-center gap-1 min-h-14 text-[11px] font-semibold select-none';

/** Phone tab bar (iOS / Android style). "More" opens the full menu drawer. */
export const BottomNav: React.FC<{ onMore: () => void; moreOpen: boolean }> = ({ onMore, moreOpen }) => (
  <nav
    aria-label="Main"
    className="md:hidden sticky bottom-0 z-40 shrink-0 flex bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
  >
    {TABS.map(({ to, label, icon: Icon, end }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        className={({ isActive }) =>
          cn(tab, isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400')
        }
      >
        {({ isActive }) => (
          <>
            <span className={cn('flex items-center justify-center w-12 h-7 rounded-full transition-colors', isActive && 'bg-blue-50 dark:bg-slate-800')}>
              <Icon className="w-5 h-5" />
            </span>
            {label}
          </>
        )}
      </NavLink>
    ))}
    <button
      type="button"
      onClick={onMore}
      aria-expanded={moreOpen}
      className={cn(tab, moreOpen ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400')}
    >
      <span className="flex items-center justify-center w-12 h-7 rounded-full">
        <Menu className="w-5 h-5" />
      </span>
      More
    </button>
  </nav>
);

export default BottomNav;
