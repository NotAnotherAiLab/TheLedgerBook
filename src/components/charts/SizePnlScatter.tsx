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
import type { SizePnlPoint } from '@/engine/analytics';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface SizePnlScatterProps {
  points: SizePnlPoint[];
  height?: number;
}

export default function SizePnlScatter({
  points,
  height = 300,
}: SizePnlScatterProps) {
  if (points.length === 0) {
    return <EmptyState title="No Size Data" description="Not enough sessions for size analysis" />;
  }

  const data = points.map((p) => ({
    x: p.size,
    y: p.netPnl,
    z: Math.max(p.durationMs / 1000, 1),
    asset: p.asset,
    side: p.side,
    durationMs: p.durationMs,
  }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <ScatterChart margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <XAxis
            type="number"
            dataKey="x"
            name="Size"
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
            tickFormatter={(v: number) => `$${v}`}
          />
          <ZAxis type="number" dataKey="z" range={[30, 100]} />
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
              if (n === 'Size') return [Number(value).toFixed(3), 'Size'];
              if (n === 'PnL') return [formatCurrency(Number(value)), 'PnL'];
              return [String(value), n];
            }}
          />
          <Scatter data={data} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell
                key={i}
                fill={
                  d.side === 'long'
                    ? 'var(--color-profit)'
                    : 'var(--color-loss)'
                }
                fillOpacity={0.5}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
