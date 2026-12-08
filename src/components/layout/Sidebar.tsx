import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Award,
  Bookmark,
  BookMarked,
  AlertCircle,
  BarChart2,
  FileText,
  Settings,
  Flame,
  Scale,
  Gamepad2,
  LogOut,
  MessageSquareHeart,
  ShieldCheck,
  Gift,
  Crown,
  Trophy
} from 'lucide-react';
import { useSession } from '../../lib/auth';
import { APP_NAME, APP_TAGLINE } from '../../lib/brand';
import { cn } from '../../lib/utils';
import { BrandMark } from '../common/BrandMark';
import { GreekKey } from '../common/Greek';

interface SidebarProps {
  className?: string;
  onClose?: () => void;
  streak?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ className, onClose, streak = 0 }) => {
  const { signOut, session } = useSession();
  const isStaff = session?.role === 'admin' || session?.role === 'viewer';
  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/play', label: 'Play', icon: Gamepad2 },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/subjects', label: 'Subjects', icon: BookOpen },
    { to: '/flashcards', label: 'Flashcards', icon: Award },
    { to: '/mistakes', label: 'Mistakes', icon: AlertCircle },
    { to: '/analytics', label: 'Analytics', icon: BarChart2 },
    { to: '/resources', label: 'Resources', icon: FileText },
    { to: '/about-cpa', label: 'About CPALE', icon: Scale },
    { to: '/sources', label: 'Our sources', icon: BookMarked },
    { to: '/plans', label: 'Plans', icon: Crown },
    { to: '/refer', label: 'Refer & earn Pro', icon: Gift },
    { to: '/feedback', label: 'Send feedback', icon: MessageSquareHeart },
    { to: '/settings', label: 'Settings', icon: Settings },
    ...(isStaff ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
  ];

  return (
    <aside
      className={cn(
        "flex flex-col w-64 h-full bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 transition-colors duration-200",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-50 dark:border-slate-800/50">
        <BrandMark variant="monogram" height={32} className="shrink-0" />
        <div>
          <h1 className="font-display font-bold text-base leading-tight tracking-tight text-slate-900 dark:text-white">
            {APP_NAME}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{APP_TAGLINE}</p>
        </div>
      </div>

      <GreekKey trigger="mount" height={10} className="text-blue-500/80" />

      {/* Streak Badge Widget */}
      {streak > 0 && (
        <div className="mx-4 mt-5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-pulse" />
            <span className="text-sm font-semibold text-amber-800 dark:text-amber-300">Daily Streak</span>
          </div>
          <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400 bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-full shadow-sm">
            {streak} Days
          </span>
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
                  isActive
                    ? "bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-[inset_3px_0_0_var(--color-voyage)]"
                    : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-slate-200"
                )
              }
            >
              <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={signOut}
          className="md:hidden w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
        >
          <LogOut className="w-5 h-5" />
          <span>Log out</span>
        </button>
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/50 flex flex-col items-center gap-2">
        <span className="text-[10px] uppercase tracking-[0.12em] font-semibold text-slate-500 dark:text-slate-400">Built by</span>
        <BrandMark variant="stacked" height={56} />
        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-1">
          {APP_NAME} v1.0.0
        </p>
      </div>
    </aside>
  );
};
export default Sidebar;
