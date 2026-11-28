import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface BarDataPoint {
  subject: string;
  correct: number;
  incorrect: number;
}

interface PerformanceBarChartProps {
  data: BarDataPoint[];
}

export const PerformanceBarChart: React.FC<PerformanceBarChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
      >
        <CartesianGrid stroke="#EFEDE7" vertical={false} />
        <XAxis
          dataKey="subject"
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
        <Legend
          verticalAlign="top"
          height={36}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingBottom: '10px' }}
        />
        <Bar dataKey="correct" name="Correct" fill="#22C55E" radius={[4, 4, 0, 0]} />
        <Bar dataKey="incorrect" name="Incorrect" fill="#EF4444" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};
export default PerformanceBarChart;
