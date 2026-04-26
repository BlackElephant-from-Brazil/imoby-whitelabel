'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyPoint } from '@/lib/analytics/queries';

function formatDay(day: string): string {
  // YYYY-MM-DD → DD/MM
  const [, m, d] = day.split('-');
  return `${d}/${m}`;
}

export function VisitsChart({ data }: { data: DailyPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
          <XAxis
            dataKey="day"
            tickFormatter={formatDay}
            tick={{ fontSize: 11, fill: 'currentColor', fillOpacity: 0.6 }}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'currentColor', fillOpacity: 0.6 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            width={36}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 0,
              fontSize: 12,
            }}
            labelFormatter={(label) => formatDay(String(label))}
            formatter={(value, name) => [
              String(value),
              name === 'page_view' ? 'Visitas' : 'Visualizações',
            ]}
          />
          <Line
            type="monotone"
            dataKey="page_view"
            stroke="var(--foreground)"
            strokeWidth={1.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="property_view"
            stroke="var(--accent)"
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
