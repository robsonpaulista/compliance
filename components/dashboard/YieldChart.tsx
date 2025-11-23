'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface YieldData {
  date: string;
  yield: number;
  batchId: string;
}

interface YieldChartProps {
  data: YieldData[];
}

export function YieldChart({ data }: YieldChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="date" 
          tick={{ fontSize: 10 }}
          angle={-45}
          textAnchor="end"
          height={60}
        />
        <YAxis 
          label={{ value: 'Rendimento (%)', angle: -90, position: 'insideLeft', style: { fontSize: 10 } }}
          tick={{ fontSize: 10 }}
        />
        <Tooltip 
          formatter={(value: number) => [`${value.toFixed(2)}%`, 'Rendimento']}
          labelFormatter={(label) => `Data: ${label}`}
        />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="yield" 
          stroke="#FF7F50" 
          strokeWidth={2}
          name="Rendimento (%)"
          dot={{ r: 4, fill: '#FF7F50' }}
          activeDot={{ r: 6, fill: '#FF6B35' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

