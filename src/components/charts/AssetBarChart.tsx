import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface AssetBarData {
  asset: string;
  value: number;
}

interface AssetBarChartProps {
  data: AssetBarData[];
  height?: number;
  maxBars?: number;
}

export default function AssetBarChart({
  data,
  height = 300,
  maxBars = 10,
}: AssetBarChartProps) {
  const sorted = [...data]
    .sort((a, b) => b.value - a.value)
    .slice(0, maxBars);

  if (sorted.length === 0) {
    return (
      <EmptyState
        title="No Asset Data"
        description="Import a CSV to see per-asset performance"
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart
          data={sorted}
          layout="vertical"
          margin={{ top: 0, right: 10, left: 50, bottom: 0 }}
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
            tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
          />
          <YAxis
            type="category"
            dataKey="asset"
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 11,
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
              fontSize: 12,
              color: 'var(--text-primary)',
            }}
            formatter={(value: unknown) => [formatCurrency(Number(value)), 'PnL']}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {sorted.map((entry) => (
              <Cell
                key={entry.asset}
                fill={
                  entry.value >= 0
                    ? 'var(--color-profit)'
                    : 'var(--color-loss)'
                }
                fillOpacity={0.8}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
