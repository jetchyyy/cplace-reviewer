import React from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAdminData } from './useAdmin';
import { Bars, ErrorNote, Loading, PageTitle, Panel, Stat, STATUS_LABEL, examLabel, fmt, pct } from './ui';

interface OverviewData {
  users: number;
  newToday: number;
  new7: number;
  new30: number;
  active1: number;
  active7: number;
  active30: number;
  answered: number;
  correct: number;
  byProvider: Record<string, number>;
  byStatus: Record<string, number>;
  byExam: Record<string, number>;
  focus: Record<string, number>;
  openReports: number;
  newFeedback: number;
  daily: { date: string; signups: number; questions: number; activeUsers: number }[];
}

const toBars = (o: Record<string, number>, label: (k: string) => string = (k) => k) =>
  Object.entries(o)
    .map(([k, v]) => ({ label: label(k), value: v }))
    .sort((a, b) => b.value - a.value);

const Overview: React.FC = () => {
  const { data, error, loading } = useAdminData<OverviewData>('/api/admin/overview');
  if (loading && !data) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  if (!data) return null;

  const chart = data.daily.map((d) => ({
    ...d,
    day: new Date(d.date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }),
  }));

  return (
    <>
      <PageTitle title="Overview" sub="CEEPA at a glance. Activity counts include only signed-in users." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        <Stat label="Total users" value={fmt(data.users)} hint={`+${fmt(data.newToday)} today`} />
        <Stat label="New sign-ups" value={fmt(data.new7)} hint={`7 days · ${fmt(data.new30)} in 30 days`} />
        <Stat label="Active users" value={fmt(data.active7)} hint={`7 days · ${fmt(data.active1)} today · ${fmt(data.active30)} in 30 days`} />
        <Stat label="Questions answered" value={fmt(data.answered)} hint={`${pct(data.correct, data.answered)} answered correctly`} />
      </div>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Link to="/admin/content">
          <Stat label="Open question reports" value={fmt(data.openReports)} tone={data.openReports ? 'alert' : 'default'} hint="Review in Content →" />
        </Link>
        <Link to="/admin/feedback">
          <Stat label="New feedback" value={fmt(data.newFeedback)} tone={data.newFeedback ? 'alert' : 'default'} hint="Read in Feedback →" />
        </Link>
      </div>

      <Panel title="Last 30 days" className="mb-6">
        <div className="h-64 -ml-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chart} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="a1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF6F07" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#FF6F07" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#8792A3" strokeOpacity={0.2} vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#8792A3' }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#8792A3' }} tickLine={false} axisLine={false} width={36} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #DCE1E8', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="activeUsers" name="Active users" stroke="#152839" strokeWidth={2} fill="transparent" />
              <Area type="monotone" dataKey="signups" name="Sign-ups" stroke="#FF6F07" strokeWidth={2} fill="url(#a1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid md:grid-cols-2 gap-6">
        <Panel title="Sign-in method">
          <Bars data={toBars(data.byProvider, (k) => (k === 'google' ? 'Google' : k === 'email' ? 'Email' : k))} />
        </Panel>
        <Panel title="Who's reviewing">
          <Bars data={toBars(data.byStatus, (k) => STATUS_LABEL[k] ?? k)} />
        </Panel>
        <Panel title="Target exam">
          <Bars data={toBars(data.byExam, examLabel)} empty="No target exam answers yet." />
        </Panel>
        <Panel title="Subjects people want help with">
          <Bars data={toBars(data.focus)} empty="No focus subjects picked yet." />
        </Panel>
      </div>
    </>
  );
};

export default Overview;
