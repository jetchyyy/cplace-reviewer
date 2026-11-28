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
            <stop offset="5%" stopColor="#FF6F07" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#FF6F07" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#EFEDE7" vertical={false} />
        <XAxis
          dataKey="day"
          tick={{ fill: '#8792A3', fontSize: 10, fontWeight: 700 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#8792A3', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#152839',
            border: 'none',
            borderRadius: '8px',
            color: '#F9F8F3',
            fontSize: '11px',
            fontWeight: 'bold',
          }}
        />
        <Area
          type="monotone"
          dataKey="minutes"
          name="Minutes Studied"
          stroke="#FF6F07"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorMinutes)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
export default StudyStreakLineChart;
