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
        <PolarGrid stroke="#DCE1E8" strokeDasharray="3 3" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: '#8792A3', fontSize: 10, fontWeight: 700 }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 100]}
          tick={{ fill: '#8792A3', fontSize: 8 }}
        />
        <Radar
          name="Average Score"
          dataKey="score"
          stroke="#FF6F07"
          fill="#FF6F07"
          fillOpacity={0.25}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
};
export default SubjectRadarChart;
