import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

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

export const App: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    // Read daily streak on load
    try {
      const storedStats = localStorage.getItem('cpa-user-stats');
      if (storedStats) {
        const stats = JSON.parse(storedStats);
        setStreak(stats.streak || 0);
      } else {
        // Default seed to make design look full
        setStreak(5);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <Router>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 transition-colors duration-200">
        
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
            <div className="relative flex flex-col w-64 h-full animate-slide-in">
              <Sidebar streak={streak} onClose={toggleMobileMenu} />
            </div>
          </div>
        )}

        {/* MAIN BODY WRAPPER */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Navbar onMenuClick={toggleMobileMenu} streak={streak} />
          
          <main className="flex-1 overflow-y-auto flex flex-col">
            <Routes>
              <Route path="/" element={<Home />} />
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
        </div>

      </div>
    </Router>
  );
};
export default App;
