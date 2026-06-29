import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { StreakSegment } from '@/engine/analytics';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface StreakAnalysisChartProps {
  segments: StreakSegment[];
  longestWinStreak: number;
  longestLossStreak: number;
  currentStreak: number;
  currentStreakType: 'win' | 'loss' | 'none';
  height?: number;
}

export default function StreakAnalysisChart({
  segments,
  longestWinStreak,
  longestLossStreak,
  currentStreak,
  currentStreakType,
  height = 280,
}: StreakAnalysisChartProps) {
  if (segments.length === 0) {
    return <EmptyState title="No Streak Data" description="Not enough sessions for streak analysis" />;
  }

  const chartData = segments.map((s, i) => ({
    index: i,
    value: s.netPnl,
    streakLen: s.streakLength,
    result: s.result,
    equity: s.runningEquity,
    date: s.timestamp,
  }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <XAxis dataKey="index" hide />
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
            formatter={(value: unknown, name: unknown) => {
              const n = String(name ?? '');
              if (n === 'value') return [formatCurrency(Number(value)), 'PnL'];
              return [String(value), n];
            }}
            labelFormatter={(label: unknown) => {
              const idx = Number(label);
              const seg = segments[idx];
              if (!seg) return '';
              return `#${idx + 1} | ${seg.result.toUpperCase()} | Streak: ${seg.streakLength}`;
            }}
          />
          <Bar dataKey="value" radius={[1, 1, 0, 0]}>
            {chartData.map((d, i) => (
              <Cell
                key={i}
                fill={
                  d.result === 'win'
                    ? 'var(--color-profit)'
                    : 'var(--color-loss)'
                }
                fillOpacity={0.6 + Math.min(d.streakLen * 0.08, 0.4)}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Summary row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          padding: 'var(--space-3) 0',
          borderTop: '1px solid var(--border-panel)',
          marginTop: 'var(--space-2)',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 10, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Best Win</div>
          <div className="font-data text-profit" style={{ fontSize: 14 }}>
            {longestWinStreak}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 10, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Worst Loss</div>
          <div className="font-data text-loss" style={{ fontSize: 14 }}>
            {longestLossStreak}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 10, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Current</div>
          <div
            className="font-data"
            style={{
              fontSize: 14,
              color:
                currentStreakType === 'win'
                  ? 'var(--color-profit)'
                  : currentStreakType === 'loss'
                    ? 'var(--color-loss)'
                    : 'var(--text-secondary)',
            }}
          >
            {currentStreak}
            <span style={{ fontSize: 10 }}>
              {currentStreakType === 'win' ? 'W' : currentStreakType === 'loss' ? 'L' : ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
