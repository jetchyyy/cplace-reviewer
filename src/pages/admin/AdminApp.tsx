import React from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import {
  ArrowLeft,
  BellRing,
  CreditCard,
  FileWarning,
  LayoutDashboard,
  Megaphone,
  MessageSquareHeart,
  School,
  ScrollText,
  ShieldCheck,
  TicketPercent,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { BrandMark } from '../../components/common/BrandMark';
import { GreekKey, MeanderField } from '../../components/common/Greek';
import { useTheme } from '../../hooks/useTheme';
import { useSession } from '../../lib/auth';
import { cn } from '../../lib/utils';
import { Badge } from './ui';
import Overview from './Overview';
import UsersPage from './UsersPage';
import UserDetail from './UserDetail';
import Payments from './Payments';
import Revenue from './Revenue';
import Billing from './Billing';
import Promos from './Promos';
import Partners from './Partners';
import Content from './Content';
import FeedbackAdmin from './FeedbackAdmin';
import Announcements from './Announcements';
import Notifications from './Notifications';
import Team from './Team';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users, end: false },
  { to: '/admin/payments', label: 'Payments', icon: Wallet, end: false },
  { to: '/admin/revenue', label: 'Revenue', icon: TrendingUp, end: false },
  { to: '/admin/billing', label: 'Plans & payment setup', icon: CreditCard, end: false },
  { to: '/admin/promos', label: 'Promo codes', icon: TicketPercent, end: false },
  { to: '/admin/partners', label: 'Partners', icon: School, end: false },
  { to: '/admin/content', label: 'Content', icon: FileWarning, end: false },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquareHeart, end: false },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone, end: false },
  { to: '/admin/notifications', label: 'Notifications', icon: BellRing, end: false },
  { to: '/admin/team', label: 'Team & audit log', icon: ScrollText, end: false },
];

/** CEEPA admin dashboard. Every request is checked again on the Worker; this only hides the UI. */
const AdminApp: React.FC = () => {
  useTheme();
  const { session } = useSession();

  return (
    <div className="min-h-dvh lg:h-dvh lg:flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      {/* Sidebar (desktop) / top bar (phone) */}
      <aside className="relative overflow-hidden bg-navy text-warm-white lg:w-64 lg:shrink-0 lg:flex lg:flex-col pt-[env(safe-area-inset-top)]">
        <MeanderField className="text-white/[0.04]" />
        <div className="relative flex items-center justify-between gap-3 px-4 lg:px-6 h-16 lg:h-20">
          <div className="flex items-center gap-2.5">
            <BrandMark height={32} reverse />
            <div className="leading-tight">
              <p className="font-display font-bold">CEEPA Admin</p>
              <p className="text-[11px] text-mist">Signed in as {session?.role}</p>
            </div>
          </div>
          <Link to="/" className="lg:hidden inline-flex items-center gap-1.5 text-sm font-semibold text-mist hover:text-white">
            <ArrowLeft className="w-4 h-4" /> App
          </Link>
        </div>
        <GreekKey trigger="mount" height={10} className="relative text-blue-500/80" />
        <nav className="relative flex lg:flex-col gap-1 overflow-x-auto scrollbar-hide px-3 py-3 lg:py-5 lg:flex-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'shrink-0 flex items-center gap-2.5 h-10 px-3 rounded-xl text-sm font-medium transition-colors',
                  isActive ? 'bg-white/10 text-white shadow-[inset_3px_0_0_var(--color-voyage)]' : 'text-mist hover:bg-white/5 hover:text-white',
                )
              }
            >
              <Icon className="w-4.5 h-4.5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="relative hidden lg:block p-4">
          <Link to="/" className="flex items-center gap-2 h-10 px-3 rounded-xl text-sm font-semibold text-mist hover:bg-white/5 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Back to the app
          </Link>
        </div>
      </aside>

      <main className="flex-1 lg:overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 pb-[calc(env(safe-area-inset-bottom)+2rem)]">
          {session?.role === 'viewer' && (
            <p className="mb-6 flex items-center gap-2 text-sm text-slate-500">
              <ShieldCheck className="w-4 h-4" /> <Badge>Viewer</Badge> You can see everything here but not change it.
            </p>
          )}
          <Routes>
            <Route index element={<Overview />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserDetail />} />
            <Route path="payments" element={<Payments />} />
            <Route path="revenue" element={<Revenue />} />
            <Route path="billing" element={<Billing />} />
            <Route path="promos" element={<Promos />} />
            <Route path="partners" element={<Partners />} />
            <Route path="content" element={<Content />} />
            <Route path="feedback" element={<FeedbackAdmin />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="team" element={<Team />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default AdminApp;
