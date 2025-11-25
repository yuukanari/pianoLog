import React from 'react';
import { PracticeSession } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Labels } from '../services/i18n';

interface AnalyticsProps {
  sessions: PracticeSession[];
  labels: Labels;
}

const Analytics: React.FC<AnalyticsProps> = ({ sessions, labels }) => {
  // Aggregate data by day (last 7 days)
  const getLast7DaysData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString(undefined, { weekday: 'short' }); // e.g., "Mon"
      
      // Find sessions for this day
      const daySessions = sessions.filter(s => {
        const sDate = new Date(s.date);
        return sDate.getDate() === d.getDate() && 
               sDate.getMonth() === d.getMonth() && 
               sDate.getFullYear() === d.getFullYear();
      });

      const totalMinutes = daySessions.reduce((acc, curr) => acc + curr.durationMinutes, 0);
      data.push({ name: dateStr, minutes: totalMinutes });
    }
    return data;
  };

  const data = getLast7DaysData();

  return (
    <div className="space-y-8">
      <div className="bg-piano-dark p-6 rounded-2xl border border-piano-gray/30">
        <h3 className="text-xl font-serif text-white mb-6">{labels.stats.last7Days}</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis 
                dataKey="name" 
                stroke="#666" 
                tick={{ fill: '#888', fontSize: 12 }} 
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                stroke="#666" 
                tick={{ fill: '#888', fontSize: 12 }} 
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: '#1a1a1a', borderColor: '#444', color: '#fff' }}
              />
              <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.minutes > 0 ? '#d4af37' : '#2d2d2d'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-piano-dark p-6 rounded-2xl border border-piano-gray/30">
             <h4 className="text-gray-400 text-sm uppercase tracking-wider mb-2">{labels.stats.totalPractice}</h4>
             <div className="text-4xl font-serif text-white">
                {Math.floor(sessions.reduce((acc,s) => acc + s.durationMinutes, 0) / 60)} <span className="text-lg text-piano-gold">{labels.stats.hrs}</span>
             </div>
        </div>
        <div className="bg-piano-dark p-6 rounded-2xl border border-piano-gray/30">
             <h4 className="text-gray-400 text-sm uppercase tracking-wider mb-2">{labels.stats.avgSession}</h4>
             <div className="text-4xl font-serif text-white">
                {sessions.length > 0 ? Math.round(sessions.reduce((acc,s) => acc + s.durationMinutes, 0) / sessions.length) : 0} <span className="text-lg text-piano-gold">{labels.stats.min}</span>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;