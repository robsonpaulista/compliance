'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AvariasData {
  date: string;
  avarias: number;
}

interface AvariasChartProps {
  data: AvariasData[];
}

export function AvariasChart({ data }: AvariasChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="date" 
          tick={{ fontSize: 10 }}
          angle={-45}
          textAnchor="end"
          height={60}
        />
        <YAxis 
          label={{ value: 'Quantidade (kg)', angle: -90, position: 'insideLeft', style: { fontSize: 10 } }}
          tick={{ fontSize: 10 }}
        />
        <Tooltip 
          formatter={(value: number) => [`${value} kg`, 'Avarias']}
          labelFormatter={(label) => `Data: ${label}`}
        />
        <Bar 
          dataKey="avarias" 
          fill="#DC143C" 
          name="Avarias"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

