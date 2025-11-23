'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Line, ComposedChart } from 'recharts';

interface InventoryData {
  date: string;
  totalInventories: number;
  totalAdjustments: number;
  totalDiffKg: number;
  avgDiffPct: number;
}

interface InventoryChartProps {
  data: InventoryData[];
}

export function InventoryChart({ data }: InventoryChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ComposedChart data={data}>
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
          label={{ value: 'Quantidade', angle: -90, position: 'insideLeft', style: { fontSize: 10 } }}
          tick={{ fontSize: 10 }}
        />
        <YAxis 
          yAxisId="right" 
          orientation="right"
          label={{ value: 'Divergência (kg)', angle: 90, position: 'insideRight', style: { fontSize: 10 } }}
          tick={{ fontSize: 10 }}
        />
        <Tooltip 
          formatter={(value: number, name: string) => {
            if (name === 'Inventários') return [value, 'Inventários realizados'];
            if (name === 'Ajustes') return [value, 'Ajustes necessários'];
            if (name === 'Divergência Total') return [`${value.toFixed(2)} kg`, 'Divergência Total'];
            return [value, name];
          }}
          labelFormatter={(label) => `Data: ${label}`}
        />
        <Legend />
        <Bar 
          yAxisId="left"
          dataKey="totalInventories" 
          fill="#FF7F50" 
          name="Inventários"
          radius={[4, 4, 0, 0]}
        />
        <Bar 
          yAxisId="left"
          dataKey="totalAdjustments" 
          fill="#FF4500" 
          name="Ajustes"
          radius={[4, 4, 0, 0]}
        />
        <Line 
          yAxisId="right"
          type="monotone" 
          dataKey="totalDiffKg" 
          stroke="#DC143C" 
          strokeWidth={2}
          name="Divergência Total"
          dot={{ r: 4, fill: '#DC143C' }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

