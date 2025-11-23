'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface StockBalanceData {
  date: string;
  opening: number;
  closing: number;
  in: number;
  out: number;
}

interface StockBalanceChartProps {
  data: StockBalanceData[];
  productName?: string;
}

export function StockBalanceChart({ data, productName }: StockBalanceChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorOpening" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#FF7F50" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#FF7F50" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="colorClosing" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#FFE135" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#FFE135" stopOpacity={0}/>
          </linearGradient>
        </defs>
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
          formatter={(value: number, name: string) => [`${value.toFixed(2)} kg`, name]}
          labelFormatter={(label) => `Data: ${label}`}
        />
        <Legend />
        <Area 
          type="monotone" 
          dataKey="opening" 
          stackId="1"
          stroke="#FF7F50" 
          fill="url(#colorOpening)"
          name="Saldo Inicial"
        />
        <Area 
          type="monotone" 
          dataKey="in" 
          stackId="2"
          stroke="#FFE135" 
          fill="#FFE135"
          name="Entradas"
        />
        <Area 
          type="monotone" 
          dataKey="out" 
          stackId="2"
          stroke="#DC143C" 
          fill="#DC143C"
          name="Saídas"
        />
        <Area 
          type="monotone" 
          dataKey="closing" 
          stackId="3"
          stroke="#FFB84D" 
          fill="url(#colorClosing)"
          name="Saldo Final"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

