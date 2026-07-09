import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface LineDataPoint {
  day: string; // E.g., "Mon", "Tue"
  minutes: number;
}

interface StudyStreakLineChartProps {
  data: LineDataPoint[];
}

export const StudyStreakLineChart: React.FC<StudyStreakLineChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
      >
        <defs>
          <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="day"
          tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#94a3b8', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1e293b',
            border: 'none',
            borderRadius: '8px',
            color: '#f8fafc',
            fontSize: '11px',
            fontWeight: 'bold',
          }}
        />
        <Area
          type="monotone"
          dataKey="minutes"
          name="Minutes Studied"
          stroke="#2563EB"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorMinutes)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
export default StudyStreakLineChart;
