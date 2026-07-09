import React, { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, Clock, AlertCircle, Flame, Calendar, Award } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/common/Card';
import { ChartCard } from '../components/charts/ChartCard';
import { SubjectRadarChart } from '../components/charts/SubjectRadarChart';
import { PerformanceBarChart } from '../components/charts/PerformanceBarChart';
import { StudyStreakLineChart } from '../components/charts/StudyStreakLineChart';
import { QuizSession, UserStats, DailyActivity } from '../types';

export const Analytics: React.FC = () => {
  const [stats, setStats] = useState<UserStats>({
    streak: 5, // fallback demo values
    lastActiveDate: null,
    totalStudyTime: 180,
    totalQuestionsAttempted: 140,
    totalCorrectQuestions: 105,
  });

  const [history, setHistory] = useState<QuizSession[]>([]);
  const [dailyAct, setDailyAct] = useState<DailyActivity[]>([]);

  useEffect(() => {
    // Read local data
    try {
      const storedStats = localStorage.getItem('cpa-user-stats');
      if (storedStats) setStats(JSON.parse(storedStats));

      const storedHistory = localStorage.getItem('cpa-quiz-history');
      if (storedHistory) setHistory(JSON.parse(storedHistory));

      const storedActivity = localStorage.getItem('cpa-daily-activity');
      if (storedActivity) setDailyAct(JSON.parse(storedActivity));
    } catch (e) {
      console.error("Error reading local stats", e);
    }
  }, []);

  // Demo fallback chart details if no history is logged yet
  const defaultRadarData = [
    { subject: 'FAR', score: 78 },
    { subject: 'AFAR', score: 68 },
    { subject: 'AUD', score: 72 },
    { subject: 'TAX', score: 85 },
    { subject: 'RFBT', score: 90 },
    { subject: 'MAS', score: 74 },
  ];

  const defaultBarData = [
    { subject: 'FAR', correct: 35, incorrect: 10 },
    { subject: 'AFAR', correct: 20, incorrect: 10 },
    { subject: 'AUD', correct: 25, incorrect: 8 },
    { subject: 'TAX', correct: 40, incorrect: 7 },
    { subject: 'RFBT', correct: 50, incorrect: 5 },
    { subject: 'MAS', correct: 30, incorrect: 10 },
  ];

  const defaultLineData = [
    { day: 'Mon', minutes: 30 },
    { day: 'Tue', minutes: 45 },
    { day: 'Wed', minutes: 20 },
    { day: 'Thu', minutes: 60 },
    { day: 'Fri', minutes: 40 },
    { day: 'Sat', minutes: 90 },
    { day: 'Sun', minutes: 50 },
  ];

  // Process actual user history if available
  const hasUserHistory = history.length > 0;
  
  const getRadarData = () => {
    if (!hasUserHistory) return defaultRadarData;
    const subjects = ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS'];
    return subjects.map(code => {
      const subHistory = history.filter(h => h.subjectId === code);
      const avg = subHistory.length > 0
        ? subHistory.reduce((acc, h) => acc + (h.score / h.questions.length) * 100, 0) / subHistory.length
        : 60; // fallback if no attempts
      return { subject: code, score: Math.round(avg) };
    });
  };

  const getBarData = () => {
    if (!hasUserHistory) return defaultBarData;
    const subjects = ['FAR', 'AFAR', 'AUD', 'TAX', 'RFBT', 'MAS'];
    return subjects.map(code => {
      const subHistory = history.filter(h => h.subjectId === code);
      let correct = 0;
      let total = 0;
      subHistory.forEach(h => {
        correct += h.score;
        total += h.questions.length;
      });
      return {
        subject: code,
        correct,
        incorrect: total - correct
      };
    });
  };

  const getLineData = () => {
    if (dailyAct.length === 0) return defaultLineData;
    // Map last 7 days of daily activity
    return dailyAct.slice(-7).map(a => {
      const date = new Date(a.date);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      return {
        day: dayName,
        minutes: a.minutes
      };
    });
  };

  const totalAttempted = stats.totalQuestionsAttempted || 140;
  const totalCorrect = stats.totalCorrectQuestions || 105;
  const overallAccuracy = Math.round((totalCorrect / totalAttempted) * 100);

  return (
    <PageWrapper>
      {/* Title */}
      <div className="text-left mb-8">
        <h2 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100">
          Performance Analytics
        </h2>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          Real-time metrics detailing subject strengths, accuracy tracking, and weekly study consistency.
        </p>
      </div>

      {/* Overview Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total hours */}
        <Card className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Study Time</span>
            <p className="text-lg font-black text-slate-800 dark:text-slate-100 mt-0.5">
              {Math.round(stats.totalStudyTime / 60)} Hours
            </p>
          </div>
        </Card>

        {/* Accuracy */}
        <Card className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/20 text-teal-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overall Grade</span>
            <p className="text-lg font-black text-slate-800 dark:text-slate-100 mt-0.5">
              {overallAccuracy}%
            </p>
          </div>
        </Card>

        {/* Attempted */}
        <Card className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/20 text-purple-600">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Questions Answered</span>
            <p className="text-lg font-black text-slate-800 dark:text-slate-100 mt-0.5">
              {totalAttempted} items
            </p>
          </div>
        </Card>

        {/* Streak */}
        <Card className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/20 text-orange-500">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Streak</span>
            <p className="text-lg font-black text-slate-800 dark:text-slate-100 mt-0.5">
              {stats.streak} Days
            </p>
          </div>
        </Card>
      </div>

      {/* Recharts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Subject Strength Radar */}
        <div className="lg:col-span-1">
          <ChartCard
            title="Subject Strength Radar"
            subtitle="Passing mark is >= 75%"
          >
            <SubjectRadarChart data={getRadarData()} />
          </ChartCard>
        </div>

        {/* Correct/Incorrect count */}
        <div className="lg:col-span-1">
          <ChartCard
            title="Syllabus Accuracy Log"
            subtitle="Correct vs. Incorrect questions count"
          >
            <PerformanceBarChart data={getBarData()} />
          </ChartCard>
        </div>

        {/* Daily Study line chart */}
        <div className="lg:col-span-1 md:col-span-2">
          <ChartCard
            title="Study Activity Timeline"
            subtitle="Minutes spent studying per day"
          >
            <StudyStreakLineChart data={getLineData()} />
          </ChartCard>
        </div>

      </div>

      {/* History Log Table */}
      {hasUserHistory && (
        <Card className="p-5 overflow-hidden">
          <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            Session History Log
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold text-slate-500 dark:text-slate-400">
              <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="p-3 rounded-l-lg">Date</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Score</th>
                  <th className="p-3 rounded-r-lg">Time Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((session) => {
                  const dateStr = new Date(session.timestamp).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  });
                  const isPassed = (session.score / session.questions.length) >= 0.75;

                  return (
                    <tr key={session.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                      <td className="p-3 font-bold text-slate-700 dark:text-slate-300">{dateStr}</td>
                      <td className="p-3 font-extrabold text-blue-600 dark:text-blue-400">{session.subjectId}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] ${
                          session.isMock
                            ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400'
                            : 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400'
                        }`}>
                          {session.isMock ? 'Mock Exam' : 'Graded Quiz'}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`font-bold ${isPassed ? 'text-green-600' : 'text-red-500'}`}>
                          {session.score} / {session.questions.length} ({Math.round((session.score / session.questions.length) * 100)}%)
                        </span>
                      </td>
                      <td className="p-3">{Math.round(session.timeSpent / 60)}m {session.timeSpent % 60}s</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </PageWrapper>
  );
};
export default Analytics;
