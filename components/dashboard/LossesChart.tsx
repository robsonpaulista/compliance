'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface LossData {
  date: string;
  lossesKg: number;
  lossesPct: number;
  batchId: string;
}

interface LossesChartProps {
  data: LossData[];
}

export function LossesChart({ data }: LossesChartProps) {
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
          yAxisId="left"
          label={{ value: 'Perdas (kg)', angle: -90, position: 'insideLeft', style: { fontSize: 10 } }}
          tick={{ fontSize: 10 }}
        />
        <YAxis 
          yAxisId="right" 
          orientation="right"
          label={{ value: 'Perdas (%)', angle: 90, position: 'insideRight', style: { fontSize: 10 } }}
          tick={{ fontSize: 10 }}
        />
        <Tooltip 
          formatter={(value: number, name: string) => {
            if (name === 'Perdas (kg)') return [`${value.toFixed(2)} kg`, name];
            return [`${value.toFixed(2)}%`, name];
          }}
          labelFormatter={(label) => `Data: ${label}`}
        />
        <Legend />
        <Bar 
          yAxisId="left"
          dataKey="lossesKg" 
          fill="#DC143C" 
          name="Perdas (kg)"
          radius={[4, 4, 0, 0]}
        />
        <Bar 
          yAxisId="right"
          dataKey="lossesPct" 
          fill="#FF4500" 
          name="Perdas (%)"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

