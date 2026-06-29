import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import type { HoldTimePoint } from '@/engine/analytics';
import { formatCurrency, formatDuration } from '@/utils/formatters';
import { assetColorMap } from '@/utils/chartColors';
import EmptyState from '@/components/common/EmptyState';

interface HoldTimeScatterProps {
  points: HoldTimePoint[];
  height?: number;
  colorBy?: 'asset' | 'side';
}

export default function HoldTimeScatter({
  points,
  height = 300,
  colorBy = 'asset',
}: HoldTimeScatterProps) {
  if (points.length === 0) {
    return <EmptyState title="No Hold Time Data" description="Not enough closed sessions for hold time analysis" />;
  }

  const assets = [...new Set(points.map((p) => p.asset))];
  const colors = assetColorMap(assets);

  const data = points.map((p) => ({
    x: Math.max(p.durationMs / (1000 * 60), 0.1), // minutes
    y: p.netPnl,
    z: Math.max(p.size * 10, 1),
    asset: p.asset,
    side: p.side,
    durationMs: p.durationMs,
    size: p.size,
  }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <ScatterChart margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <XAxis
            type="number"
            dataKey="x"
            name="Duration"
            unit=" min"
            scale="log"
            domain={['auto', 'auto']}
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 10,
              fill: 'var(--text-dim)',
            }}
            axisLine={{ stroke: 'rgba(255,255,255,0.04)' }}
            tickLine={false}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="PnL"
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 10,
              fill: 'var(--text-dim)',
            }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
          />
          <ZAxis type="number" dataKey="z" range={[30, 120]} />
          <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" />
          <Tooltip
            contentStyle={{
              background: 'rgba(13, 18, 32, 0.95)',
              border: '1px solid var(--border-bright)',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-data)',
              fontSize: 11,
              color: 'var(--text-primary)',
            }}
            formatter={(value: unknown, name: unknown) => {
              const n = String(name ?? '');
              if (n === 'Duration') return [formatDuration(Number(value) * 60 * 1000), 'Duration'];
              if (n === 'PnL') return [formatCurrency(Number(value)), 'PnL'];
              return [String(value), n];
            }}
          />
          <Scatter data={data} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell
                key={i}
                fill={
                  colorBy === 'side'
                    ? d.side === 'long'
                      ? 'var(--color-profit)'
                      : 'var(--color-loss)'
                    : (colors[d.asset] ?? 'var(--accent-primary)')
                }
                fillOpacity={0.6}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
