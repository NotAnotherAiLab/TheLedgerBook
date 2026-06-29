import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { CHART_COLORS } from '@/utils/chartColors';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface EquityPoint {
  date: string;
  value: number;
}

interface EquityCurveChartProps {
  data: EquityPoint[];
  height?: number;
}

export default function EquityCurveChart({
  data,
  height = 300,
}: EquityCurveChartProps) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="No Equity Data"
        description="Import a CSV to see your equity curve"
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.3} />
              <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 11,
              fill: CHART_COLORS.muted,
            }}
            axisLine={{ stroke: CHART_COLORS.grid }}
            tickLine={false}
          />
          <YAxis
            tick={{
              fontFamily: 'var(--font-data)',
              fontSize: 11,
              fill: CHART_COLORS.muted,
            }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{
              background: CHART_COLORS.tooltipBg,
              border: '1px solid var(--border-bright)',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-data)',
              fontSize: 12,
              color: 'var(--text-primary)',
            }}
            formatter={(value: unknown) => [formatCurrency(Number(value)), 'PnL']}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={CHART_COLORS.primary}
            strokeWidth={1.5}
            fill="url(#equityGrad)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
