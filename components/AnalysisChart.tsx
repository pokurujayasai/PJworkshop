
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ReviewEntry, DashboardStats } from '../types';
import { SENTIMENT_COLORS } from '../constants';

interface Props {
  reviews: ReviewEntry[];
}

const AnalysisChart: React.FC<Props> = ({ reviews }) => {
  const analyzed = reviews.filter(r => r.analysis);
  
  const stats: DashboardStats = analyzed.reduce((acc, curr) => {
    const s = curr.analysis!.sentiment;
    if (s === 'POSITIVE') acc.positive++;
    else if (s === 'NEGATIVE') acc.negative++;
    else acc.neutral++;
    acc.avgConfidence += curr.analysis!.confidence;
    return acc;
  }, { total: analyzed.length, positive: 0, negative: 0, neutral: 0, avgConfidence: 0 });

  if (stats.total > 0) {
    stats.avgConfidence = stats.avgConfidence / stats.total;
  }

  const pieData = [
    { name: 'Positive', value: stats.positive, color: SENTIMENT_COLORS.POSITIVE },
    { name: 'Neutral', value: stats.neutral, color: SENTIMENT_COLORS.NEUTRAL },
    { name: 'Negative', value: stats.negative, color: SENTIMENT_COLORS.NEGATIVE },
  ].filter(d => d.value > 0);

  // Group emotions for average across all analyzed reviews
  const emotionData = analyzed.length > 0 ? [
    { name: 'Joy', val: analyzed.reduce((sum, r) => sum + r.analysis!.emotions.joy, 0) / analyzed.length },
    { name: 'Anger', val: analyzed.reduce((sum, r) => sum + r.analysis!.emotions.anger, 0) / analyzed.length },
    { name: 'Sadness', val: analyzed.reduce((sum, r) => sum + r.analysis!.emotions.sadness, 0) / analyzed.length },
    { name: 'Surprise', val: analyzed.reduce((sum, r) => sum + r.analysis!.emotions.surprise, 0) / analyzed.length },
  ] : [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Sentiment Distribution</h3>
        {analyzed.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 italic">No data analyzed yet</div>
        )}
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Average Emotional Tone</h3>
        {analyzed.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={emotionData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
              <XAxis type="number" domain={[0, 1]} hide />
              <YAxis dataKey="name" type="category" width={70} />
              <Tooltip formatter={(value: number) => value.toFixed(2)} />
              <Bar dataKey="val" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 italic">No data analyzed yet</div>
        )}
      </div>
    </div>
  );
};

export default AnalysisChart;
