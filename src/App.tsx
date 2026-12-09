import React, { Suspense, lazy, useState, useEffect } from 'react';
import { liveStreak } from './lib/activity';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { saveRefCode } from './lib/referral';
import ReferralRewardToast from './components/layout/ReferralRewardToast';
import NotificationPrompt from './components/layout/NotificationPrompt';
import ReferralSpotlight from './components/referral/ReferralSpotlight';
import InstallAppPrompt from './components/layout/InstallAppPrompt';
import PetBuddy from './components/play/PetBuddy';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import BottomNav from './components/layout/BottomNav';
import AnnouncementBanner from './components/layout/AnnouncementBanner';
import { OfferBanner } from './components/layout/OfferBanner';

// Pages
// Each page is its own file, downloaded when first opened, so the landing
// page doesn't wait for the quiz, games and charts.
const Home = lazy(() => import('./pages/Home'));
const Subjects = lazy(() => import('./pages/Subjects'));
const Quiz = lazy(() => import('./pages/Quiz'));
const Practice = lazy(() => import('./pages/Practice'));
const MockExam = lazy(() => import('./pages/MockExam'));
const Flashcards = lazy(() => import('./pages/Flashcards'));
const Mistakes = lazy(() => import('./pages/Mistakes'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Resources = lazy(() => import('./pages/Resources'));
const AboutCPA = lazy(() => import('./pages/AboutCPA'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const AuthConfirm = lazy(() => import('./pages/AuthConfirm'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const PrivacyPolicy = lazy(() => import('./pages/legal/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/legal/Terms'));
const Sources = lazy(() => import('./pages/legal/Sources'));
const Feedback = lazy(() => import('./pages/Feedback'));
const Refer = lazy(() => import('./pages/Refer'));
const Plans = lazy(() => import('./pages/Plans'));
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));
const Play = lazy(() => import('./pages/Play'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const QuickRun = lazy(() => import('./pages/play/QuickRun'));
const SwipeCards = lazy(() => import('./pages/play/SwipeCards'));
const Match = lazy(() => import('./pages/play/Match'));
const Lightning = lazy(() => import('./pages/play/Lightning'));
const Crossword = lazy(() => import('./pages/play/Crossword'));
const SnakesLadders = lazy(() => import('./pages/play/SnakesLadders'));
const Pet = lazy(() => import('./pages/play/Pet'));
const BossBattle = lazy(() => import('./pages/play/BossBattle'));
const DailyChallenge = lazy(() => import('./pages/play/DailyChallenge'));
const JournalBuilder = lazy(() => import('./pages/play/JournalBuilder'));
const TermGuess = lazy(() => import('./pages/play/TermGuess'));
const SpotTheError = lazy(() => import('./pages/play/SpotTheError'));
const LiveHub = lazy(() => import('./pages/play/live/LiveHub'));
const LiveRoom = lazy(() => import('./pages/play/live/LiveRoom'));

import { useSession } from './lib/auth';
import { PROMO_HASH_RE } from './shared/billing';
import { STUDENT_CODE_HASH_RE } from './shared/emails';
import { isStandaloneMode } from './lib/pwaInstall';
import { AuthProvider } from './components/auth/AuthProvider';
import { FullScreenLoader, InlineLoader } from './components/common/Loader';

export const App: React.FC = () => (
  <AuthProvider>
    <Router>
      <Suspense fallback={<Splash />}>
      <Routes>
        <Route path="/welcome" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/confirm" element={<AuthConfirm />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/sources" element={<Sources />} />
        <Route path="/r/:code" element={<InviteLink />} />
        <Route path="/admin/*" element={<RequireSession staff><AdminApp /></RequireSession>} />
        <Route path="/*" element={<RequireSession><AppShell /></RequireSession>} />
      </Routes>
      </Suspense>
    </Router>
  </AuthProvider>
);

const RETURN_KEY = 'ceepa-return-to';
function rememberReturnPath(path: string) {
  try {
    sessionStorage.setItem(RETURN_KEY, path);
  } catch {
    // ignore
  }
}
/** The remembered link, cleared once we're on it (idempotent, so safe during render). */
function returnPath(current: string): string | null {
  try {
    const v = sessionStorage.getItem(RETURN_KEY);
    if (v === current) sessionStorage.removeItem(RETURN_KEY);
    return v && v !== current ? v : null;
  } catch {
    return null;
  }
}

/** Signed-out visitors see the landing page first; signed-in ones wait until their progress is on the device. */
const RequireSession: React.FC<{ children: React.ReactNode; staff?: boolean }> = ({ children, staff }) => {
  const { status, session, signedOutToLogin } = useSession();
  const { pathname, hash } = useLocation();
  if (status === 'signed-out') {
    // A friend's room invite: come back to it after logging in or signing up.
    if (pathname.startsWith('/play/live/')) rememberReturnPath(pathname);
    // The button in a student code email.
    if (pathname === '/plans' && STUDENT_CODE_HASH_RE.test(hash)) rememberReturnPath(pathname + hash);
    // An offer banner or shared promo link: sign up first, then back to the plans with the code.
    if (pathname === '/plans' && PROMO_HASH_RE.test(hash) && !signedOutToLogin) {
      rememberReturnPath(pathname + hash);
      return <Navigate to={isStandaloneMode() ? '/login' : '/signup'} replace />;
    }
    const to = staff || signedOutToLogin || isStandaloneMode() ? '/login' : '/welcome';
    return <Navigate to={to} replace />;
  }
  if (status !== 'ready' || !session) return <Splash />;
  // New Google accounts (and anyone who skipped it) answer the onboarding questions first.
  if (session.needsOnboarding) return <Navigate to="/onboarding" replace />;
  const back = returnPath(pathname + hash);
  if (back) return <Navigate to={back} replace />;
  if (staff && session.role !== 'admin' && session.role !== 'viewer') return <Navigate to="/" replace />;
  return <>{children}</>;
};

/** Invite link /r/CODE: remember the code, then sign up (signed-in visitors just land on Home). */
const InviteLink: React.FC = () => {
  const { code = '' } = useParams();
  saveRefCode(code);
  return <Navigate to={`/signup?ref=${encodeURIComponent(code)}`} replace />;
};

const PageSpinner: React.FC = () => <InlineLoader label="Opening" />;

/**
 * Full-screen loader with real milestones: checking the account (to 80%), then putting
 * the account's progress on the device (to 95%). The app replaces it when ready.
 */
const Splash: React.FC = () => {
  const { status } = useSession();
  if (status === 'loading') return <FullScreenLoader target={0.8} text="Checking your account" />;
  if (status === 'syncing') return <FullScreenLoader target={0.95} text="Loading your progress" />;
  return <FullScreenLoader target={0.9} text="Opening CEEPA" />;
};

const AppShell: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [streak, setStreak] = useState(0);
  const { offer } = useSession();
  const { pathname } = useLocation();

  useEffect(() => {
    // Read daily streak on load
    try {
      const storedStats = localStorage.getItem('cpa-user-stats');
      if (storedStats) {
        const stats = JSON.parse(storedStats);
        setStreak(liveStreak(stats));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
      <div className="min-h-dvh md:h-dvh flex w-full md:overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 transition-colors duration-200">
        
        {/* DESKTOP SIDEBAR */}
        <div className="hidden md:block h-full shrink-0">
          <Sidebar streak={streak} />
        </div>

        {/* MOBILE SIDEBAR DRAWER */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Backdrop overlay */}
            <div
              onClick={toggleMobileMenu}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            />
            <div className="relative flex flex-col w-64 h-full animate-slide-in pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] bg-white dark:bg-slate-900">
              <Sidebar streak={streak} onClose={toggleMobileMenu} />
            </div>
          </div>
        )}

        {/* MAIN BODY WRAPPER */}
        <div className="flex-1 flex flex-col min-w-0 md:h-full md:overflow-hidden">
          <Navbar streak={streak} />
          <AnnouncementBanner />
          {/* Only here, so it never interrupts a quiz or game. */}
          {(pathname === '/' || pathname === '/plans') && <OfferBanner offer={offer} />}
          
          <main className="flex-1 flex flex-col md:overflow-y-auto md:overscroll-contain md:pb-[env(safe-area-inset-bottom)]">
            {/* Inside the shell, keep the sidebar and top bar while a page loads. */}
            <Suspense fallback={<PageSpinner />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/play" element={<Play />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/play/run" element={<QuickRun />} />
              <Route path="/play/swipe" element={<SwipeCards />} />
              <Route path="/play/match" element={<Match />} />
              <Route path="/play/lightning" element={<Lightning />} />
              <Route path="/play/crossword" element={<Crossword />} />
              <Route path="/play/snakes-ladders" element={<SnakesLadders />} />
              <Route path="/play/pet" element={<Pet />} />
              <Route path="/play/boss" element={<BossBattle />} />
              <Route path="/play/daily" element={<DailyChallenge />} />
              <Route path="/play/journal" element={<JournalBuilder />} />
              <Route path="/play/term-guess" element={<TermGuess />} />
              <Route path="/play/spot-the-error" element={<SpotTheError />} />
              <Route path="/play/live" element={<LiveHub />} />
              <Route path="/play/live/:code" element={<LiveRoom />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/mock-exam" element={<MockExam />} />
              <Route path="/flashcards" element={<Flashcards />} />
              <Route path="/mistakes" element={<Mistakes />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/about-cpa" element={<AboutCPA />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="/refer" element={<Refer />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
            <Footer />
          </main>
          <BottomNav onMore={toggleMobileMenu} moreOpen={isMobileMenuOpen} />
          <InstallAppPrompt />
          <NotificationPrompt />
          <ReferralRewardToast />
          <PetBuddy />
          <ReferralSpotlight />
        </div>

      </div>
  );
};
export default App;
