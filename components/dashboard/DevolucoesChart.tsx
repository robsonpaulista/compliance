'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DevolucoesData {
  date: string;
  devolucoes: number;
}

interface DevolucoesChartProps {
  data: DevolucoesData[];
}

export function DevolucoesChart({ data }: DevolucoesChartProps) {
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
          formatter={(value: number) => [`${value} kg`, 'Devoluções']}
          labelFormatter={(label) => `Data: ${label}`}
        />
        <Bar 
          dataKey="devolucoes" 
          fill="#FF4500" 
          name="Devoluções"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

