import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Calendar, Clock, Flame, Target, TrendingDown, TrendingUp } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/common/Card';
import { Ody } from '../components/common/Ody';
import { ChartCard } from '../components/charts/ChartCard';
import { SubjectRadarChart } from '../components/charts/SubjectRadarChart';
import { PerformanceBarChart } from '../components/charts/PerformanceBarChart';
import { StudyStreakLineChart } from '../components/charts/StudyStreakLineChart';
import { UpgradePrompt } from '../components/plan/UpgradePrompt';
import { loadProgress } from '../game/progress';
import { dateKey } from '../game/random';
import { liveStreak } from '../lib/activity';
import { useTrack } from '../lib/tracks';
import { useSession } from '../lib/auth';
import { useIsPro } from '../lib/plan';
import { playQuery } from '../lib/topics';
import { type DailyActivity, type SubjectCode, type QuizSession, type UserStats } from '../types';

/** The pass mark used across CEEPA (the CPALE requires 75% average). */
const PASS = 75;
/** Fewer answers than this in a subject isn't enough to call it strong or weak. */
const MIN_FOR_INSIGHT = 10;

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const studyTime = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

/**
 * The signed-in user's real performance. Progress is synced from their account onto
 * the device at login, so reading it here shows the same numbers on every device.
 */
export const Analytics: React.FC = () => {
  const { session } = useSession();
  const isPro = useIsPro();
  const track = useTrack();

  const data = useMemo(() => {
    const stats = readJson<Partial<UserStats> | null>('cpa-user-stats', null);
    const history = readJson<QuizSession[]>('cpa-quiz-history', []);
    const activity = readJson<DailyActivity[]>('cpa-daily-activity', []);
    const mistakes = readJson<unknown[]>('cpa-mistakes', []);
    const progress = loadProgress(localStorage);

    // Per subject: every answered question in quizzes, mock exams, practice and games.
    const subjects = track.subjects.map((code) => {
      const s = progress.subjectStats[code] ?? { answered: 0, correct: 0 };
      return { code, answered: s.answered, correct: s.correct, accuracy: s.answered ? Math.round((s.correct / s.answered) * 100) : null };
    });

    // Last 7 calendar days, including days with no study.
    const byDate = new Map((Array.isArray(activity) ? activity : []).map((a) => [a.date, a]));
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const a = byDate.get(dateKey(d));
      return { day: d.toLocaleDateString('en-PH', { weekday: 'short' }), minutes: a?.minutes ?? 0, questions: a?.questionsSolved ?? 0 };
    });

    const answered = stats?.totalQuestionsAttempted ?? 0;
    const correct = stats?.totalCorrectQuestions ?? 0;
    const rated = subjects.filter((s) => s.answered >= MIN_FOR_INSIGHT && s.accuracy !== null);
    const weakest = rated.length ? rated.reduce((a, b) => ((a.accuracy ?? 0) <= (b.accuracy ?? 0) ? a : b)) : null;
    const strongest = rated.length > 1 ? rated.reduce((a, b) => ((a.accuracy ?? 0) >= (b.accuracy ?? 0) ? a : b)) : null;

    return {
      answered,
      accuracy: answered ? Math.round((correct / answered) * 100) : null,
      minutes: stats?.totalStudyTime ?? 0,
      streak: liveStreak(stats ? { streak: stats.streak, lastActiveDate: stats.lastActiveDate } : null),
      mistakes: Array.isArray(mistakes) ? mistakes.length : 0,
      subjects,
      week,
      weekMinutes: week.reduce((n, d) => n + d.minutes, 0),
      weekDays: week.filter((d) => d.minutes > 0 || d.questions > 0).length,
      weakest,
      strongest: strongest && strongest.code !== weakest?.code ? strongest : null,
      history: [...(Array.isArray(history) ? history : [])].sort((a, b) => b.timestamp - a.timestamp).slice(0, 20),
    };
  }, [track]);

  const hasData = data.answered > 0 || data.minutes > 0;
  const practiceLink = (code: string) => `/play${playQuery({ subject: code as SubjectCode, type: 'all', topic: null })}`;

  const detailedBreakdown = (
    <>
      {/* Strongest / weakest */}
      {(data.weakest || data.strongest) && (
        <div className="grid md:grid-cols-2 gap-4 md:gap-6 mb-6">
          {data.weakest && (
            <Card className="p-5 flex items-center gap-4">
              <span className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Needs the most work</p>
                <p className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
                  {data.weakest.code} · {data.weakest.accuracy}%
                </p>
              </div>
              <Link to={practiceLink(data.weakest.code)} className="shrink-0 inline-flex items-center h-10 px-4 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 text-sm font-semibold">
                Practice <ArrowRight className="w-4 h-4 ml-1.5" />
              </Link>
            </Card>
          )}
          {data.strongest && (
            <Card className="p-5 flex items-center gap-4">
              <span className="w-11 h-11 shrink-0 rounded-xl bg-green-50 dark:bg-green-950/30 flex items-center justify-center">
                <Target className="w-5 h-5 text-green-600 dark:text-green-400" />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Your strongest subject</p>
                <p className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
                  {data.strongest.code} · {data.strongest.accuracy}%
                </p>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <ChartCard title="Accuracy by subject" subtitle="Pass mark is 75%. Subjects you haven't tried show 0.">
          <SubjectRadarChart data={data.subjects.map((s) => ({ subject: s.code, score: s.accuracy ?? 0 }))} />
        </ChartCard>
        <ChartCard title="Correct vs incorrect" subtitle="Questions answered per subject">
          <PerformanceBarChart data={data.subjects.map((s) => ({ subject: s.code, correct: s.correct, incorrect: s.answered - s.correct }))} />
        </ChartCard>
        <div className="md:col-span-2 lg:col-span-1">
          <ChartCard title="Last 7 days" subtitle="Minutes spent studying per day">
            <StudyStreakLineChart data={data.week.map((d) => ({ day: d.day, minutes: d.minutes }))} />
          </ChartCard>
        </div>
      </div>

      {/* Per-subject table: the exact numbers behind the charts */}
      <Card className="p-5 overflow-hidden">
        <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-4">By subject</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="font-medium py-2 pr-4">Subject</th>
                <th className="font-medium py-2 pr-4 text-right">Answered</th>
                <th className="font-medium py-2 pr-4 text-right">Correct</th>
                <th className="font-medium py-2 pr-4 text-right">Accuracy</th>
                <th className="font-medium py-2" />
              </tr>
            </thead>
            <tbody>
              {data.subjects.map((s) => (
                <tr key={s.code} className="border-b last:border-0 border-slate-100 dark:border-slate-800">
                  <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-slate-50">{s.code}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{s.answered.toLocaleString('en-PH')}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{s.correct.toLocaleString('en-PH')}</td>
                  <td
                    className={`py-2.5 pr-4 text-right tabular-nums font-semibold ${
                      s.accuracy === null ? 'text-slate-400' : s.accuracy >= PASS ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {s.accuracy === null ? '–' : `${s.accuracy}%`}
                  </td>
                  <td className="py-2.5 text-right">
                    <Link to={practiceLink(s.code)} className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap">
                      Practice
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );

  return (
    <PageWrapper>
      <div className="text-left mb-8">
        <h2 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100">
          {session?.name ? `${session.name}'s performance` : 'Your performance'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your accuracy, study time and progress by subject, from every quiz and game you&rsquo;ve played.</p>
      </div>

      {!hasData ? (
        <Card className="p-8 md:p-12 flex flex-col items-center text-center">
          <Ody expression="thinking" size={110} />
          <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50 mt-6">No study data yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-md">
            Answer a few questions and your accuracy, strongest and weakest subjects and study time will show up here.
          </p>
          <Link to="/play" className="mt-6 inline-flex items-center h-11 px-5 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-900 font-semibold">
            Start a quick run <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Card>
      ) : (
        <>
          {/* Overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
            {[
              { icon: Clock, label: 'Study time', value: studyTime(data.minutes), hint: `${studyTime(data.weekMinutes)} this week` },
              {
                icon: TrendingUp,
                label: 'Accuracy',
                value: data.accuracy === null ? '–' : `${data.accuracy}%`,
                hint: data.accuracy === null ? '' : data.accuracy >= PASS ? 'At or above the 75% pass mark' : `${PASS - data.accuracy} points below 75%`,
              },
              { icon: Award, label: 'Questions answered', value: data.answered.toLocaleString('en-PH'), hint: `${data.mistakes} in your mistakes pool` },
              { icon: Flame, label: 'Current streak', value: `${data.streak} ${data.streak === 1 ? 'day' : 'days'}`, hint: `Studied ${data.weekDays} of the last 7 days` },
            ].map(({ icon: Icon, label, value, hint }) => (
              <Card key={label} className="p-4 md:p-5">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Icon className="w-4 h-4" />
                  <span className="text-xs font-semibold">{label}</span>
                </div>
                <p className="font-display font-bold text-2xl text-slate-900 dark:text-slate-50 mt-2 tabular-nums">{value}</p>
                {hint && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{hint}</p>}
              </Card>
            ))}
          </div>

          {/* Detailed subject & weak-area breakdown (Pro) */}
          {isPro ? (
            <div className="mb-8">{detailedBreakdown}</div>
          ) : (
            <div className="relative mb-8 min-h-[320px]">
              <div aria-hidden="true" inert className="select-none pointer-events-none blur-[6px] opacity-60">
                {detailedBreakdown}
              </div>
              <div className="absolute inset-0 flex items-center justify-center p-4 rounded-2xl bg-gradient-to-b from-slate-50/40 via-slate-50/75 to-slate-50/90 dark:from-slate-950/40 dark:via-slate-950/75 dark:to-slate-950/90">
                <UpgradePrompt
                  variant="inline"
                  className="max-w-lg w-full shadow-lg"
                  title="Unlock subject & weak-area analytics"
                  message="See your strongest and weakest subjects, accuracy radar, and per-subject breakdown with Pro."
                />
              </div>
            </div>
          )}

          {/* Quiz and mock exam history */}
          {data.history.length > 0 && (
            <Card className="p-5 overflow-hidden">
              <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Recent quizzes and mock exams
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                      <th className="font-medium py-2 pr-4">Date</th>
                      <th className="font-medium py-2 pr-4">Subject</th>
                      <th className="font-medium py-2 pr-4">Type</th>
                      <th className="font-medium py-2 pr-4">Score</th>
                      <th className="font-medium py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.history.map((s) => {
                      const total = s.questions?.length || 0;
                      const pct = total ? Math.round((s.score / total) * 100) : 0;
                      return (
                        <tr key={s.id} className="border-b last:border-0 border-slate-100 dark:border-slate-800">
                          <td className="py-2.5 pr-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                            {new Date(s.timestamp).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                          </td>
                          <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-slate-50">{s.subjectId}</td>
                          <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">{s.isMock ? 'Mock exam' : 'Quiz'}</td>
                          <td className={`py-2.5 pr-4 font-semibold whitespace-nowrap ${pct >= PASS ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {s.score} / {total} ({pct}%)
                          </td>
                          <td className="py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                            {Math.floor(s.timeSpent / 60)}m {s.timeSpent % 60}s
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </PageWrapper>
  );
};
export default Analytics;
