import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import EmptyState from '@/components/common/EmptyState';
import type { TradeSession } from '@/types';

interface SessionDistributionChartProps {
  sessions: TradeSession[];
  height?: number;
  bins?: number;
}

export default function SessionDistributionChart({
  sessions,
  height = 250,
  bins = 16,
}: SessionDistributionChartProps) {
  const closed = useMemo(
    () => sessions.filter((s) => s.closeTime !== null),
    [sessions],
  );

  const data = useMemo(() => {
    if (closed.length === 0) return [];

    const pnls = closed.map((s) => s.netPnl);
    const min = Math.min(...pnls);
    const max = Math.max(...pnls);
    const range = max - min || 1;
    const binWidth = range / bins;

    const buckets: { label: string; count: number; isProfit: boolean }[] = [];
    for (let i = 0; i < bins; i++) {
      const low = min + i * binWidth;
      const high = low + binWidth;
      const count = pnls.filter((p) => p >= low && (i === bins - 1 ? p <= high : p < high)).length;
      buckets.push({
        label: `$${Math.round(low)}`,
        count,
        isProfit: low >= 0,
      });
    }
    return buckets;
  }, [closed, bins]);

  if (closed.length === 0) {
    return (
      <EmptyState
        title="No Session Data"
        description="Import a CSV to see session distribution"
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 0, right: 10, left: 40, bottom: 0 }}>
          <XAxis
            dataKey="label"
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 9,
              fill: 'var(--text-dim)',
            }}
            axisLine={{ stroke: 'rgba(255,255,255,0.04)' }}
            tickLine={false}
            interval={Math.floor(bins / 8)}
          />
          <YAxis
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 10,
              fill: 'var(--text-dim)',
            }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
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
          />
          <Bar dataKey="count" radius={[2, 2, 0, 0]}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={
                  entry.isProfit
                    ? 'var(--color-profit)'
                    : 'var(--color-loss)'
                }
                fillOpacity={0.7}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
