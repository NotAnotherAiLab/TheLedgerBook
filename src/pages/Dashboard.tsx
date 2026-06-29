import { useTradeStore } from '@/store/useTradeStore';
import { formatCurrency, formatPercent, formatNumber } from '@/utils/formatters';
import StatCard from '@/components/common/StatCard';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import EquityCurveChart from '@/components/charts/EquityCurveChart';
import DrawdownChart from '@/components/charts/DrawdownChart';
import AssetBarChart from '@/components/charts/AssetBarChart';
import SessionDistributionChart from '@/components/charts/SessionDistributionChart';
import PnlHeatmapCalendar from '@/components/charts/PnlHeatmapCalendar';
import Tag from '@/components/common/Tag';

export default function Dashboard() {
  const trades = useTradeStore((s) => s.trades);
  const sessions = useTradeStore((s) => s.sessions);
  const metrics = useTradeStore((s) => s.metrics);
  const assetStats = useTradeStore((s) => s.assetStats);
  const dailyStats = useTradeStore((s) => s.dailyStats);

  if (trades.length === 0) {
    return (
      <EmptyState
        title="NO TRADE DATA DETECTED"
        description="Import your Hyperliquid CSV in Settings to begin analysis"
        actionLabel="Open Settings"
        onAction={() => window.location.hash = '#/settings'}
      />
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
    runningDrawdown,
  } = metrics;

  // Top and bottom assets
  const assetEntries = Object.entries(assetStats)
    .map(([asset, stats]) => ({ asset, value: stats.totalNetPnl }));

  // Recent sessions (last 10 closed)
  const recentSessions = sessions
    .filter((s) => s.closeTime !== null)
    .slice(-10)
    .reverse();

  return (
    <div className="animate-panel-enter">
      <PageHeader title="Dashboard" description="Portfolio performance overview" />

      {/* KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-6)',
        }}
      >
        <StatCard
          label="Net PnL"
          value={formatCurrency(totalNetPnl)}
          tone={totalNetPnl >= 0 ? 'profit' : 'loss'}
        />
        <StatCard
          label="Win Rate"
          value={formatPercent(winRate)}
          tone="default"
          subtitle={`${metrics.winningSessions}W / ${metrics.losingSessions}L`}
        />
        <StatCard
          label="Profit Factor"
          value={formatNumber(profitFactor)}
          tone="default"
        />
        <StatCard
          label="Max Drawdown"
          value={formatCurrency(maxDrawdown)}
          tone="loss"
        />
        <StatCard
          label="Sessions"
          value={totalSessions.toLocaleString()}
          tone="default"
        />
        <StatCard
          label="Total Fees"
          value={formatCurrency(totalFees)}
          tone="loss"
        />
      </div>

      {/* Main grid row: Equity Curve + Drawdown */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
              <span className="hud-panel-title">Equity Curve</span>
            </div>
            <EquityCurveChart data={equityCurve} height={280} />
          </div>
        </div>

        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
              <span className="hud-panel-title">Drawdown</span>
            </div>
            <DrawdownChart data={runningDrawdown} height={280} />
          </div>
        </div>
      </div>

      {/* Second grid row: Heatmap + Top/Bottom Assets */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
              <span className="hud-panel-title">PnL Calendar</span>
            </div>
            <PnlHeatmapCalendar stats={dailyStats} />
          </div>
        </div>

        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
              <span className="hud-panel-title">Top / Bottom Assets</span>
            </div>
            <AssetBarChart data={assetEntries} height={280} />
          </div>
        </div>
      </div>

      {/* Third grid row: Session Distribution + Recent Sessions */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-4)',
        }}
      >
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
              <span className="hud-panel-title">Session Distribution</span>
            </div>
            <SessionDistributionChart sessions={sessions} height={240} />
          </div>
        </div>

        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
              <span className="hud-panel-title">Recent Sessions</span>
            </div>
            <div style={{ maxHeight: 260, overflowY: 'auto' }}>
              {recentSessions.map((s) => (
                <div
                  key={s.sessionId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-2) 0',
                    borderBottom: '1px solid var(--border-panel)',
                    fontSize: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <span className="font-data" style={{ color: 'var(--text-secondary)' }}>
                      {s.asset.toUpperCase()}
                    </span>
                    <Tag tone={s.side === 'long' ? 'profit' : 'loss'}>
                      {s.side}
                    </Tag>
                  </div>
                  <span
                    className="font-data"
                    style={{
                      color: s.netPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)',
                      fontWeight: 500,
                    }}
                  >
                    {formatCurrency(s.netPnl)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
