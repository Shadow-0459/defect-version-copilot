import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

const data = [
  { name: 'P0 (阻断)', urgency: 100, tolerance: 0 },
  { name: 'P1 (核心)', urgency: 80, tolerance: 20 },
  { name: 'P2 (次要)', urgency: 40, tolerance: 60 },
  { name: 'P3 (体验)', urgency: 20, tolerance: 80 },
];

export const RiskChart: React.FC = () => {
  return (
    <div className="h-[250px] w-full font-sans">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis dataKey="name" type="category" width={70} tick={{fontSize: 11, fill: '#6B7280'}} axisLine={false} tickLine={false} />
          <Tooltip 
            cursor={{fill: '#F3F4F6', radius: 8}} 
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', fontSize: '12px' }}
          />
          <Legend wrapperStyle={{fontSize: '12px', color: '#6B7280'}} iconType="circle" />
          <Bar dataKey="urgency" name="修复紧迫性" stackId="a" fill="#FF3B30" barSize={16} radius={[0, 0, 0, 0]} />
          <Bar dataKey="tolerance" name="延期容忍度" stackId="a" fill="#007AFF" barSize={16} radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};