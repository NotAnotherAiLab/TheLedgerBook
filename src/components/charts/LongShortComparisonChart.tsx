import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { LongShortComparisonRow } from '@/engine/analytics';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface LongShortComparisonChartProps {
  rows: LongShortComparisonRow[];
  height?: number;
  mode?: 'pnl' | 'wr';
}

export default function LongShortComparisonChart({
  rows,
  height = 300,
  mode = 'pnl',
}: LongShortComparisonChartProps) {
  const topAssets = useMemo(() => {
    return [...rows]
      .filter((r) => r.longSessions + r.shortSessions >= 3)
      .slice(0, 12);
  }, [rows]);

  const chartData = useMemo(
    () =>
      topAssets.map((r) => ({
        asset: r.asset.toUpperCase(),
        long: mode === 'pnl' ? r.longNetPnl : r.longWinRate * 100,
        short: mode === 'pnl' ? r.shortNetPnl : r.shortWinRate * 100,
      })),
    [topAssets, mode],
  );

  if (rows.length === 0) {
    return <EmptyState title="No Comparison Data" description="Need sessions from both sides to compare" />;
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 0, right: 0, bottom: 0, left: 45 }}
        >
          <XAxis
            type="number"
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 10,
              fill: 'var(--text-dim)',
            }}
            axisLine={{ stroke: 'rgba(255,255,255,0.04)' }}
            tickLine={false}
            tickFormatter={(v: number) => (mode === 'pnl' ? `$${Math.round(v)}` : `${v.toFixed(0)}%`)}
          />
          <YAxis
            type="category"
            dataKey="asset"
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 10,
              fill: 'var(--text-secondary)',
            }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(13, 18, 32, 0.95)',
              border: '1px solid var(--border-bright)',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-data)',
              fontSize: 11,
              color: 'var(--text-primary)',
            }}
            formatter={(value: unknown) =>
              mode === 'pnl'
                ? [formatCurrency(Number(value)), '']
                : [`${Number(value).toFixed(1)}%`, '']
            }
          />
          <Legend
            wrapperStyle={{
              fontFamily: 'var(--font-ui)',
              fontSize: 10,
              color: 'var(--text-dim)',
            }}
          />
          <Bar dataKey="long" name="Long" fill="var(--color-profit)" fillOpacity={0.7} radius={[0, 2, 2, 0]} />
          <Bar dataKey="short" name="Short" fill="var(--color-loss)" fillOpacity={0.7} radius={[0, 2, 2, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
