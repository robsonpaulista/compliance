'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface BonificacoesData {
  date: string;
  bonificacoes: number;
}

interface BonificacoesChartProps {
  data: BonificacoesData[];
}

export function BonificacoesChart({ data }: BonificacoesChartProps) {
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
          formatter={(value: number) => [`${value} kg`, 'Bonificações']}
          labelFormatter={(label) => `Data: ${label}`}
        />
        <Bar 
          dataKey="bonificacoes" 
          fill="#FFE135" 
          name="Bonificações"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

