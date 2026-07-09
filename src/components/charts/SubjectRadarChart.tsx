import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';

interface RadarDataPoint {
  subject: string;
  score: number;
}

interface SubjectRadarChartProps {
  data: RadarDataPoint[];
}

export const SubjectRadarChart: React.FC<SubjectRadarChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
        <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 100]}
          tick={{ fill: '#94a3b8', fontSize: 8 }}
        />
        <Radar
          name="Average Score"
          dataKey="score"
          stroke="#2563EB"
          fill="#3B82F6"
          fillOpacity={0.25}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
};
export default SubjectRadarChart;
