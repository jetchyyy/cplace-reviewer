import React, { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import BottomNav from './components/layout/BottomNav';
import AnnouncementBanner from './components/layout/AnnouncementBanner';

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
const Feedback = lazy(() => import('./pages/Feedback'));
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));
const Play = lazy(() => import('./pages/Play'));
const QuickRun = lazy(() => import('./pages/play/QuickRun'));
const SwipeCards = lazy(() => import('./pages/play/SwipeCards'));
const Match = lazy(() => import('./pages/play/Match'));
const Lightning = lazy(() => import('./pages/play/Lightning'));
const Crossword = lazy(() => import('./pages/play/Crossword'));
const SnakesLadders = lazy(() => import('./pages/play/SnakesLadders'));

import { useSession } from './lib/auth';
import { AuthProvider } from './components/auth/AuthProvider';
import { BrandMark } from './components/common/BrandMark';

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
        <Route path="/admin/*" element={<RequireSession staff><AdminApp /></RequireSession>} />
        <Route path="/*" element={<RequireSession><AppShell /></RequireSession>} />
      </Routes>
      </Suspense>
    </Router>
  </AuthProvider>
);

/** Signed-out visitors see the landing page first; signed-in ones wait until their progress is on the device. */
const RequireSession: React.FC<{ children: React.ReactNode; staff?: boolean }> = ({ children, staff }) => {
  const { status, session } = useSession();
  if (status === 'signed-out') return <Navigate to={staff ? '/login' : '/welcome'} replace />;
  if (status !== 'ready' || !session) return <Splash />;
  // New Google accounts (and anyone who skipped it) answer the onboarding questions first.
  if (session.needsOnboarding) return <Navigate to="/onboarding" replace />;
  if (staff && session.role !== 'admin' && session.role !== 'viewer') return <Navigate to="/" replace />;
  return <>{children}</>;
};

const PageSpinner: React.FC = () => (
  <div className="flex-1 flex items-center justify-center py-24" role="status" aria-label="Loading">
    <div className="w-8 h-8 rounded-full border-[3px] border-slate-200 dark:border-slate-800 border-t-blue-500 animate-spin" />
  </div>
);

const Splash: React.FC = () => (
  <div className="min-h-dvh flex flex-col items-center justify-center gap-5 bg-slate-50 dark:bg-slate-950" role="status" aria-label="Loading your progress">
    <BrandMark height={40} />
    <div className="w-8 h-8 rounded-full border-[3px] border-slate-200 dark:border-slate-800 border-t-blue-500 animate-spin" />
  </div>
);

const AppShell: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    // Read daily streak on load
    try {
      const storedStats = localStorage.getItem('cpa-user-stats');
      if (storedStats) {
        const stats = JSON.parse(storedStats);
        setStreak(stats.streak || 0);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
      <div className="flex h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 transition-colors duration-200">
        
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
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Navbar streak={streak} />
          <AnnouncementBanner />
          
          <main className="flex-1 overflow-y-auto overscroll-contain flex flex-col md:pb-[env(safe-area-inset-bottom)]">
            {/* Inside the shell, keep the sidebar and top bar while a page loads. */}
            <Suspense fallback={<PageSpinner />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/play" element={<Play />} />
              <Route path="/play/run" element={<QuickRun />} />
              <Route path="/play/swipe" element={<SwipeCards />} />
              <Route path="/play/match" element={<Match />} />
              <Route path="/play/lightning" element={<Lightning />} />
              <Route path="/play/crossword" element={<Crossword />} />
              <Route path="/play/snakes-ladders" element={<SnakesLadders />} />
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
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
            <Footer />
          </main>
          <BottomNav onMore={toggleMobileMenu} moreOpen={isMobileMenuOpen} />
        </div>

      </div>
  );
};
export default App;
