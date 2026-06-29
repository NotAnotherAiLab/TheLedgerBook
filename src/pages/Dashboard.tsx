import { useEffect, useRef, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useTradeStore } from '@/store/useTradeStore';

function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 2,
  isCurrency = false,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  isCurrency?: boolean;
}) {
  const [display, setDisplay] = useState(0);
  const raf = useRef<number>(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 800;
    const from = 0;

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (value - from) * eased);
      if (progress < 1) {
        raf.current = requestAnimationFrame(animate);
      }
    };

    raf.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);

  const formatted = isCurrency
    ? `${prefix}${Math.abs(display).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}${suffix}`
    : decimals === 0
      ? `${prefix}${Math.round(display).toLocaleString()}${suffix}`
      : `${prefix}${display.toFixed(decimals)}${suffix}`;

  return <span>{formatted}</span>;
}

function KPICard({
  label,
  value,
  format,
  colorClass,
}: {
  label: string;
  value: number;
  format: 'currency' | 'percent' | 'decimal' | 'integer';
  colorClass?: string;
}) {
  const formatMap = {
    currency: { prefix: '$', decimals: 2, isCurrency: true },
    percent: { suffix: '%', decimals: 1 },
    decimal: { decimals: 2 },
    integer: { decimals: 0 },
  };
  const fmt = formatMap[format];

  return (
    <div className="hud-panel">
      <div
        className="hud-panel-content"
        style={{
          padding: 'var(--space-4)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 10,
            fontFamily: 'var(--font-ui)',
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 'var(--space-2)',
          }}
        >
          {label}
        </div>
        <div
          className={`font-display ${colorClass ?? ''}`}
          style={{ fontSize: 22 }}
        >
          <AnimatedNumber value={value} {...fmt} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const metrics = useTradeStore((s) => s.metrics);
  const trades = useTradeStore((s) => s.trades);

  const hasData = trades.length > 0;

  if (!hasData) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: 'var(--space-4)',
          animation: 'pulse-glow 3s ease-in-out infinite',
        }}
      >
        <p
          className="font-display glow-text"
          style={{
            fontSize: 20,
            letterSpacing: '0.12em',
            textAlign: 'center',
          }}
        >
          NO TRADE DATA DETECTED
        </p>
        <p className="text-muted" style={{ fontSize: 13 }}>
          Import your Hyperliquid CSV in Settings to begin analysis
        </p>
      </div>
    );
  }

  const {
    totalNetPnl,
    winRate,
    profitFactor,
    maxDrawdown,
    totalSessions,
    totalFees,
    equityCurve,
  } = metrics;

  return (
    <div className="animate-panel-enter">
      {/* KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-6)',
        }}
      >
        <KPICard
          label="Net PnL"
          value={totalNetPnl}
          format="currency"
          colorClass={totalNetPnl >= 0 ? 'text-profit' : 'text-loss'}
        />
        <KPICard
          label="Win Rate"
          value={winRate * 100}
          format="percent"
        />
        <KPICard
          label="Profit Factor"
          value={profitFactor}
          format="decimal"
        />
        <KPICard
          label="Max Drawdown"
          value={maxDrawdown}
          format="currency"
          colorClass="text-loss"
        />
        <KPICard
          label="Sessions"
          value={totalSessions}
          format="integer"
        />
        <KPICard
          label="Total Fees"
          value={totalFees}
          format="currency"
          colorClass="text-loss"
        />
      </div>

      {/* Equity Curve */}
      <div className="hud-panel" style={{ marginBottom: 'var(--space-4)' }}>
        <div
          className="hud-panel-content"
          style={{ padding: 'var(--space-5)' }}
        >
          <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
            <span className="hud-panel-title">Equity Curve</span>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={equityCurve}>
                <defs>
                  <linearGradient
                    id="equityGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--accent-primary)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--accent-primary)"
                      stopOpacity={0}
                    />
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
                  tickFormatter={(v: number) =>
                    `$${(v / 1000).toFixed(0)}k`
                  }
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-panel)',
                    border: '1px solid var(--border-bright)',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-data)',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--accent-primary)"
                  strokeWidth={1.5}
                  fill="url(#equityGradient)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
