import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface DrawdownPoint {
  date: string;
  value: number;
}

interface DrawdownChartProps {
  data: DrawdownPoint[];
  height?: number;
}

export default function DrawdownChart({
  data,
  height = 250,
}: DrawdownChartProps) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="No Drawdown Data"
        description="Import a CSV to see your drawdown chart"
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="drawdownGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-loss)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--color-loss)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 11,
              fill: 'var(--text-dim)',
            }}
            axisLine={{ stroke: 'rgba(255,255,255,0.04)' }}
            tickLine={false}
          />
          <YAxis
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 11,
              fill: 'var(--text-dim)',
            }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(13, 18, 32, 0.95)',
              border: '1px solid var(--border-bright)',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-data)',
              fontSize: 12,
              color: 'var(--text-primary)',
            }}
            formatter={(value: unknown) => [formatCurrency(Number(value)), 'Drawdown']}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--color-loss)"
            strokeWidth={1.5}
            fill="url(#drawdownGrad)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
