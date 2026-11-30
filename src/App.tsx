import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import BottomNav from './components/layout/BottomNav';

// Pages
import Home from './pages/Home';
import Subjects from './pages/Subjects';
import Quiz from './pages/Quiz';
import Practice from './pages/Practice';
import MockExam from './pages/MockExam';
import Flashcards from './pages/Flashcards';
import Mistakes from './pages/Mistakes';
import Analytics from './pages/Analytics';
import Resources from './pages/Resources';
import AboutCPA from './pages/AboutCPA';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AuthConfirm from './pages/AuthConfirm';
import { useSession } from './lib/auth';
import { AuthProvider } from './components/auth/AuthProvider';
import { BrandMark } from './components/common/BrandMark';
import Play from './pages/Play';
import QuickRun from './pages/play/QuickRun';
import SwipeCards from './pages/play/SwipeCards';
import Match from './pages/play/Match';
import Lightning from './pages/play/Lightning';
import Crossword from './pages/play/Crossword';
import SnakesLadders from './pages/play/SnakesLadders';

export const App: React.FC = () => (
  <AuthProvider>
    <Router>
      <Routes>
        <Route path="/welcome" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/confirm" element={<AuthConfirm />} />
        <Route path="/*" element={<RequireSession><AppShell /></RequireSession>} />
      </Routes>
    </Router>
  </AuthProvider>
);

/** Signed-out visitors see the landing page first; signed-in ones wait until their progress is on the device. */
const RequireSession: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { status } = useSession();
  if (status === 'signed-out') return <Navigate to="/welcome" replace />;
  if (status !== 'ready') return <Splash />;
  return <>{children}</>;
};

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
          
          <main className="flex-1 overflow-y-auto overscroll-contain flex flex-col md:pb-[env(safe-area-inset-bottom)]">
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
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Footer />
          </main>
          <BottomNav onMore={toggleMobileMenu} moreOpen={isMobileMenuOpen} />
        </div>

      </div>
  );
};
export default App;
