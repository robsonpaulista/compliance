'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

interface DivergenceData {
  date: string;
  diffPct: number;
  nfNumber: string;
}

interface EntryDivergenceChartProps {
  data: DivergenceData[];
  tolerance?: number;
}

export function EntryDivergenceChart({ data, tolerance = 5 }: EntryDivergenceChartProps) {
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
          label={{ value: 'Divergência (%)', angle: -90, position: 'insideLeft', style: { fontSize: 10 } }}
          tick={{ fontSize: 10 }}
        />
        <Tooltip 
          formatter={(value: number) => [`${value.toFixed(2)}%`, 'Divergência']}
          labelFormatter={(label, payload) => {
            if (payload && payload[0]) {
              return `NF: ${payload[0].payload.nfNumber} - ${label}`;
            }
            return label;
          }}
        />
        <Legend />
        <ReferenceLine y={tolerance} stroke="#FFB84D" strokeDasharray="5 5" label="Tolerância +" />
        <ReferenceLine y={-tolerance} stroke="#FFB84D" strokeDasharray="5 5" label="Tolerância -" />
        <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="2 2" />
        <Line 
          type="monotone" 
          dataKey="diffPct" 
          stroke="#FF7F50" 
          strokeWidth={2}
          name="Divergência (%)"
          dot={{ r: 4, fill: '#FF7F50' }}
          activeDot={{ r: 6, fill: '#FF6B35' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

