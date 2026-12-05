import React, { useState, useEffect } from 'react';
import { liveStreak } from '../lib/activity';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Target,
  Trophy,
  Clock,
  ArrowRight,
  TrendingUp,
  Bookmark,
  BookOpen,
  Award,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { ReferralPromoCard } from '../components/referral/ReferralPromoCard';
import { Card } from '../components/common/Card';
import { Ody } from '../components/common/Ody';
import { MeanderField } from '../components/common/Greek';
import { DEFAULT_DAILY_QUESTIONS, useProfile } from '../lib/profile';
import { Button } from '../components/common/Button';
import { StatisticsCard } from '../components/cards/StatisticsCard';
import { SubjectCard } from '../components/cards/SubjectCard';
import subjectsData from '../data/subjects.json';
import { subjectsOf, useTrack } from '../lib/tracks';
import { DAILY_CHALLENGE_COUNT, readDailyChallengeResult } from '../lib/dailyChallenge';
import { Subject, UserStats, QuizSession, Mistake } from '../types';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const track = useTrack();
  const trackSubjects = subjectsOf(track);
  const dailyGoal = profile?.dailyQuestions ?? DEFAULT_DAILY_QUESTIONS;
  const dailyResult = readDailyChallengeResult(track.id);
  const [stats, setStats] = useState<UserStats>({
    streak: 0,
    lastActiveDate: null,
    totalStudyTime: 0,
    totalQuestionsAttempted: 0,
    totalCorrectQuestions: 0,
  });
  
  const [history, setHistory] = useState<QuizSession[]>([]);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [bookmarksCount, setBookmarksCount] = useState(0);

  // Tips of the day array
  const studyTips = [
    { title: "Master T-Accounts", text: "Whenever you solve complex FAR or AFAR problems, quickly sketch a T-Account. Visualizing debits and credits prevents sign errors." },
    { title: "Focus on Tax Thresholds", text: "CPALE Taxation questions love testing specific threshold numbers (like the P3M VAT limit or P250k individual exemption). Keep a summary sheet handy!" },
    { title: "Statute of Frauds Tip", text: "Under RFBT, remember that contracts covered by the Statute of Frauds are still valid, they are just unenforceable in court if not in writing." },
    { title: "Audit Opinion Hierarchy", text: "Remember: Material misstatement + Pervasive = Adverse. Material scope limitation + Pervasive = Disclaimer of Opinion." },
    { title: "CVP Relationships", text: "Contribution Margin (CM) represents selling price minus variable costs. At the breakeven point, total CM exactly equals total fixed costs." }
  ];

  const [activeTip, setActiveTip] = useState(0);

  useEffect(() => {
    // Read statistics from LocalStorage
    try {
      const storedStats = localStorage.getItem('cpa-user-stats');
      if (storedStats) setStats(JSON.parse(storedStats));

      const storedHistory = localStorage.getItem('cpa-quiz-history');
      if (storedHistory) setHistory(JSON.parse(storedHistory));

      const storedMistakes = localStorage.getItem('cpa-mistakes');
      if (storedMistakes) {
        const parsedMistakes: Mistake[] = JSON.parse(storedMistakes);
        setMistakesCount(parsedMistakes.length);
      }

      const storedBookmarks = localStorage.getItem('cpa-bookmarks');
      if (storedBookmarks) setBookmarksCount(JSON.parse(storedBookmarks).length);
    } catch (e) {
      console.error("Error reading dashboard local storage data", e);
    }

    // Pick a random study tip
    setActiveTip(Math.floor(Math.random() * studyTips.length));
  }, []);

  // Compute overall completion metric (ratio of subjects studied or quizzes done)
  const accuracy = stats.totalQuestionsAttempted > 0
    ? Math.round((stats.totalCorrectQuestions / stats.totalQuestionsAttempted) * 100)
    : 0;

  // Find recently studied subject code
  const recentSubjectCode = history.length > 0 ? history[0].subjectId : null;
  const recentSubject = subjectsData.find(s => s.code === recentSubjectCode) as Subject | undefined;

  return (
    <PageWrapper>
      {/* Daily Challenge Banner */}
      <div className="relative overflow-hidden bg-navy rounded-3xl p-6 md:p-10 text-warm-white mb-8 ring-1 ring-slate-800 flex items-center gap-8">
        <MeanderField className="text-white/[0.045]" />
        <div className="relative z-10 max-w-2xl text-left">
          <Ody expression={dailyResult ? 'celebrate' : 'happy'} size={88} panel className="flex w-fit md:hidden mb-4" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-orange-300 text-[11px] font-bold uppercase tracking-wider mb-3">
            <Flame className="w-3.5 h-3.5" />
            <span>Daily Challenge &middot; {track.short}</span>
          </div>
          <h2 className="font-display font-bold text-3xl md:text-4xl tracking-tight leading-tight mb-2">
            {dailyResult
              ? `Daily Challenge Complete · ${dailyResult.score}/${dailyResult.total}`
              : `Today's ${track.short} Daily Challenge`}
          </h2>
          <p className="text-xs md:text-sm text-mist font-medium leading-relaxed mb-6">
            {dailyResult
              ? `You finished today's ${DAILY_CHALLENGE_COUNT}-question ${track.short} set. Retake it to sharpen your score or jump into Play & Review.`
              : `${DAILY_CHALLENGE_COUNT} fresh ${track.short} questions picked for today — keep your streak alive, spot weak areas, and earn bonus XP.`}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="accent" onClick={() => navigate('/quiz?daily=1')}>
              {dailyResult ? 'Retake Daily Challenge' : 'Start Daily Challenge'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate('/play')}
              className="text-warm-white hover:bg-white/10 dark:text-warm-white"
            >
              Play &amp; Review
            </Button>
          </div>
        </div>
        
        {/* Ody welcomes the user (on a warm-white panel because the hero is navy) */}
        <Ody expression={dailyResult ? 'celebrate' : 'happy'} size={150} panel className="relative hidden md:inline-flex shrink-0 ml-auto" />
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatisticsCard
          title="Daily Streak"
          value={`${liveStreak(stats)} ${liveStreak(stats) === 1 ? 'Day' : 'Days'}`}
          iconName="Flame"
          iconColorClass="text-orange-500"
          bgColorClass="bg-orange-50 dark:bg-orange-950/20"
        />
        <StatisticsCard
          title="Questions Solved"
          value={stats.totalQuestionsAttempted}
          iconName="Trophy"
          iconColorClass="text-blue-500"
          bgColorClass="bg-blue-50 dark:bg-blue-950/20"
        />
        <StatisticsCard
          title="Average Accuracy"
          value={`${accuracy}%`}
          iconName="TrendingUp"
          iconColorClass="text-teal-500"
          bgColorClass="bg-teal-50 dark:bg-teal-950/20"
        />
        <StatisticsCard
          title="Mistakes Pool"
          value={mistakesCount}
          iconName="AlertCircle"
          iconColorClass="text-red-500"
          bgColorClass="bg-red-50 dark:bg-red-950/20"
        />
      </div>

      <ReferralPromoCard />

      {/* Split Dashboard Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Goal / Progress */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100">
                  Today's Study Progress
                </h3>
              </div>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/30 px-2 py-0.5 rounded">
                Active Goals
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-2xl border border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-xs font-bold text-slate-400 uppercase">Study Time</span>
                  <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200">
                    {stats.totalStudyTime} mins
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.min((stats.totalStudyTime / 60) * 100, 100)}%` }} />
                </div>
                <span className="text-[10px] text-slate-400 font-semibold mt-2 block">Daily Goal: 60 mins</span>
              </div>

              <div className="p-4 rounded-2xl border border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-xs font-bold text-slate-400 uppercase">Questions Solved</span>
                  <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200">
                    {stats.totalQuestionsAttempted} / {dailyGoal}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: `${Math.min((stats.totalQuestionsAttempted / dailyGoal) * 100, 100)}%` }} />
                </div>
                <span className="text-[10px] text-slate-400 font-semibold mt-2 block">Daily Goal: {dailyGoal} Qs</span>
              </div>
            </div>
          </Card>

          {/* Quick Study Navigation */}
          <div>
            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              Syllabus Coverage Overview
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {trackSubjects.slice(0, 4).map((subject) => {
                const subHistory = history.filter(h => h.subjectId === subject.code);
                const avg = subHistory.length > 0
                  ? subHistory.reduce((acc, h) => acc + (h.score / h.questions.length) * 100, 0) / subHistory.length
                  : 0;
                
                return (
                  <SubjectCard
                    key={subject.id}
                    subject={subject as Subject}
                    progressPercent={subHistory.length > 0 ? Math.min(subHistory.length * 10, 100) : 0}
                    averageScore={avg}
                  />
                );
              })}
            </div>
            <div className="mt-5 text-right">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/subjects')}
                className="text-blue-600 hover:text-blue-700 font-bold p-0"
              >
                {trackSubjects.length > 1 ? `View all ${trackSubjects.length} subjects` : `Open ${track.short} topics`}
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>

        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-6">
          
          {/* Study Tip Panel */}
          <Card className="p-6 border-l-4 border-l-blue-600 bg-blue-50/10">
            <div className="flex items-center gap-2 mb-3 text-blue-600 dark:text-blue-400">
              <Award className="w-5 h-5" />
              <h4 className="font-display font-bold text-xs uppercase tracking-wider">
                CPALE Study Tip of the Day
              </h4>
            </div>
            <h5 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1 leading-snug">
              {studyTips[activeTip].title}
            </h5>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {studyTips[activeTip].text}
            </p>
          </Card>

          {/* Quick Access Card Actions */}
          <Card className="p-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Review Actions
            </h4>

            {/* Timed Mock Exam Link */}
            <div
              onClick={() => navigate('/mock-exam')}
              className="group flex items-center justify-between p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-200 hover:bg-blue-50/10 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-blue-600">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Simulate Mock Exam</p>
                  <p className="text-[10px] text-slate-400 font-medium">100 Board Exam timed items</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
            </div>

            {/* Flashcard Drill Link */}
            <div
              onClick={() => navigate('/flashcards')}
              className="group flex items-center justify-between p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-200 hover:bg-teal-50/10 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-teal-50 dark:bg-teal-950/20 text-teal-600">
                  <Award className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Active Flashcards</p>
                  <p className="text-[10px] text-slate-400 font-medium">Memorize concepts & formulas</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-1 transition-all" />
            </div>

            {/* Incorrect mistakes link */}
            <div
              onClick={() => navigate('/mistakes')}
              className="group flex items-center justify-between p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-red-200 hover:bg-red-50/10 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-50 dark:bg-red-950/20 text-red-600">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Review Mistakes</p>
                  <p className="text-[10px] text-slate-400 font-medium">{mistakesCount} logged incorrect items</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-red-600 group-hover:translate-x-1 transition-all" />
            </div>

            {/* Saved Bookmarks */}
            <div
              onClick={() => navigate('/analytics')}
              className="group flex items-center justify-between p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-slate-200 hover:bg-slate-50 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500">
                  <Bookmark className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Study Analytics</p>
                  <p className="text-[10px] text-slate-400 font-medium">Radar charts & weak topics</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" />
            </div>

          </Card>
          
          {/* Recently Studied widget */}
          {recentSubject && (
            <Card className="p-5">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Recently Studied
              </h4>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{recentSubject.name}</p>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{recentSubject.code} &bull; Estimated study time: {recentSubject.studyTime}</p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(`/subjects?code=${recentSubject.id}`)}
                  className="h-8 py-0 px-3.5 rounded-lg text-xs"
                >
                  Study
                </Button>
              </div>
            </Card>
          )}

        </div>

      </div>
    </PageWrapper>
  );
};
export default Home;
