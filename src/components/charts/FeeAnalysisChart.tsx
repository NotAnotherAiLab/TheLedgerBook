import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { FeeSeriesPoint } from '@/engine/analytics';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface FeeAnalysisChartProps {
  series: FeeSeriesPoint[];
  height?: number;
}

export default function FeeAnalysisChart({
  series,
  height = 280,
}: FeeAnalysisChartProps) {
  if (series.length === 0) {
    return <EmptyState title="No Fee Data" description="Not enough daily data for fee analysis" />;
  }

  const totalFees = series.reduce((s, p) => s + p.fees, 0);
  const avgFeesPerSession = series.length > 0 ? totalFees / series.length : 0;
  const totalGross = series.reduce((s, p) => s + p.grossPnl, 0);
  const feeRatio = totalGross > 0 ? totalFees / totalGross : 0;

  return (
    <div>
      {/* KPI row */}
      <div
        style={{
          display: 'flex',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-4)',
          flexWrap: 'wrap',
        }}
      >
        <div className="hud-panel" style={{ flex: 1, minWidth: 100 }}>
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Total Fees</div>
            <div className="font-data text-loss" style={{ fontSize: 16 }}>
              {formatCurrency(totalFees)}
            </div>
          </div>
        </div>
        <div className="hud-panel" style={{ flex: 1, minWidth: 100 }}>
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Avg/Day</div>
            <div className="font-data text-loss" style={{ fontSize: 16 }}>
              {formatCurrency(avgFeesPerSession)}
            </div>
          </div>
        </div>
        <div
          className="hud-panel"
          style={{
            flex: 1,
            minWidth: 100,
            borderColor: feeRatio > 0.15 ? 'var(--color-loss)' : undefined,
          }}
        >
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Fee/Gross</div>
            <div
              className="font-data"
              style={{
                fontSize: 16,
                color: feeRatio > 0.15 ? 'var(--color-loss)' : 'var(--text-secondary)',
              }}
            >
              {(feeRatio * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <ComposedChart data={series} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <XAxis
              dataKey="date"
              tick={{
                fontFamily: 'var(--font-data)',
                fontSize: 10,
                fill: 'var(--text-dim)',
              }}
              axisLine={{ stroke: 'rgba(255,255,255,0.04)' }}
              tickLine={false}
            />
            <YAxis
              tick={{
                fontFamily: 'var(--font-data)',
                fontSize: 10,
                fill: 'var(--text-dim)',
              }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `$${v}`}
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
            />
            <Legend
              wrapperStyle={{
                fontFamily: 'var(--font-ui)',
                fontSize: 10,
                color: 'var(--text-dim)',
              }}
            />
            <Bar
              dataKey="fees"
              name="Fees"
              fill="var(--color-loss)"
              fillOpacity={0.4}
              radius={[2, 2, 0, 0]}
            />
            <Line
              type="monotone"
              dataKey="grossPnl"
              name="Gross PnL"
              stroke="var(--color-profit)"
              strokeWidth={1.5}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="netPnl"
              name="Net PnL"
              stroke="var(--accent-primary)"
              strokeWidth={1.5}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
