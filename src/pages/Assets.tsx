import { useState, useMemo } from 'react';
import { useTradeStore } from '@/store/useTradeStore';
import { formatCurrency, formatPercent } from '@/utils/formatters';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import EmptyState from '@/components/common/EmptyState';
import EquityCurveChart from '@/components/charts/EquityCurveChart';
import SessionsTable from '@/components/tables/SessionsTable';

export default function Assets() {
  const sessions = useTradeStore((s) => s.sessions);
  const getAssetStats = useTradeStore((s) => s.getAssetStats);
  const getFilteredSessions = useTradeStore((s) => s.getFilteredSessions);

  // Get unique assets sorted by session count
  const assets = useMemo(() => {
    const count = new Map<string, number>();
    for (const s of sessions) {
      count.set(s.asset, (count.get(s.asset) ?? 0) + 1);
    }
    return [...count.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([asset]) => asset);
  }, [sessions]);

  const [selectedAsset, setSelectedAsset] = useState<string>(
    assets[0] ?? '',
  );

  const stats = selectedAsset ? getAssetStats(selectedAsset) : null;
  const assetSessions = useMemo(
    () => getFilteredSessions(selectedAsset),
    [getFilteredSessions, selectedAsset],
  );

  // Per-asset equity curve
  const equityData = useMemo(() => {
    const daily = new Map<string, number>();
    for (const s of assetSessions) {
      if (!s.closeTime) continue;
      const d = s.openTime.toISOString().slice(0, 10);
      daily.set(d, (daily.get(d) ?? 0) + s.netPnl);
    }
    const sorted = [...daily.entries()].sort(([a], [b]) => a.localeCompare(b));
    let cum = 0;
    return sorted.map(([date, pnl]) => {
      cum += pnl;
      return { date, value: cum };
    });
  }, [assetSessions]);

  // Monthly PnL bars
  const monthlyData = useMemo(() => {
    const monthly = new Map<string, { pnl: number; count: number }>();
    for (const s of assetSessions) {
      if (!s.closeTime) continue;
      const m = s.openTime.toISOString().slice(0, 7);
      const existing = monthly.get(m);
      if (existing) {
        existing.pnl += s.netPnl;
        existing.count++;
      } else {
        monthly.set(m, { pnl: s.netPnl, count: 1 });
      }
    }
    return [...monthly.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({
        month,
        value: data.pnl,
        sessions: data.count,
      }));
  }, [assetSessions]);

  if (sessions.length === 0) {
    return (
      <EmptyState
        title="No Trade Data"
        description="Import a CSV to see per-asset analytics"
        actionLabel="Open Settings"
        onAction={() => window.location.hash = '#/settings'}
      />
    );
  }

  return (
    <div className="animate-panel-enter">
      <PageHeader
        title="Asset Breakdown"
        description={
          selectedAsset
            ? `${selectedAsset.toUpperCase()} performance deep dive`
            : undefined
        }
      />

      {/* Asset selector chips */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--space-2)',
          marginBottom: 'var(--space-6)',
        }}
      >
        {assets.map((asset) => (
          <button
            key={asset}
            onClick={() => setSelectedAsset(asset)}
            style={{
              padding: 'var(--space-2) var(--space-4)',
              border: `1px solid ${
                asset === selectedAsset
                  ? 'var(--accent-primary)'
                  : 'var(--border-panel)'
              }`,
              borderRadius: 'var(--radius-sm)',
              background:
                asset === selectedAsset
                  ? 'var(--accent-primary-glow)'
                  : 'var(--bg-surface)',
              color:
                asset === selectedAsset
                  ? 'var(--accent-primary)'
                  : 'var(--text-secondary)',
              fontFamily: 'var(--font-data)',
              fontSize: 12,
              fontWeight: asset === selectedAsset ? 600 : 400,
              cursor: 'pointer',
              transition: 'all 120ms ease-out',
            }}
          >
            {asset.toUpperCase()}
          </button>
        ))}
      </div>

      {stats && (
        <>
          {/* Summary cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 'var(--space-4)',
              marginBottom: 'var(--space-6)',
            }}
          >
            <StatCard
              label="Net PnL"
              value={formatCurrency(stats.totalNetPnl)}
              tone={stats.totalNetPnl >= 0 ? 'profit' : 'loss'}
            />
            <StatCard
              label="Win Rate"
              value={formatPercent(stats.winRate)}
              subtitle={`${stats.totalSessions} sessions`}
            />
            <StatCard
              label="Profit Factor"
              value={stats.profitFactor.toFixed(2)}
            />
            <StatCard
              label="Avg PnL"
              value={formatCurrency(stats.avgNetPnl)}
            />
            <StatCard
              label="Avg Win"
              value={formatCurrency(
                assetSessions
                  .filter((s) => s.netPnl > 0)
                  .reduce(
                    (sum, s, _, arr) =>
                      sum + s.netPnl / (arr.length || 1),
                    0,
                  ),
              )}
              tone="profit"
            />
            <StatCard
              label="Avg Loss"
              value={formatCurrency(
                Math.abs(
                  assetSessions
                    .filter((s) => s.netPnl < 0)
                    .reduce(
                      (sum, s, _, arr) =>
                        sum + s.netPnl / (arr.length || 1),
                      0,
                    ),
                ),
              )}
              tone="loss"
            />
            <StatCard
              label="Long WR"
              value={formatPercent(stats.longWR)}
              subtitle={`${stats.longSessions} longs`}
            />
            <StatCard
              label="Short WR"
              value={formatPercent(stats.shortWR)}
              subtitle={`${stats.shortSessions} shorts`}
            />
          </div>

          {/* Charts row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: 'var(--space-4)',
              marginBottom: 'var(--space-6)',
            }}
          >
            <div className="hud-panel">
              <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
                <span className="hud-panel-title" style={{ marginBottom: 'var(--space-4)', display: 'block' }}>
                  Equity Curve — {selectedAsset.toUpperCase()}
                </span>
                <EquityCurveChart data={equityData} height={250} />
              </div>
            </div>

            <div className="hud-panel">
              <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
                <span className="hud-panel-title" style={{ marginBottom: 'var(--space-4)', display: 'block' }}>
                  Long vs Short
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: 'var(--space-3)',
                      background: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <span className="text-muted" style={{ fontSize: 12 }}>Long PnL</span>
                    <span
                      className="font-data"
                      style={{
                        fontSize: 13,
                        color: 'var(--color-profit)',
                      }}
                    >
                      {formatCurrency(
                        assetSessions
                          .filter((s) => s.side === 'long')
                          .reduce((sum, s) => sum + s.netPnl, 0),
                      )}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: 'var(--space-3)',
                      background: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <span className="text-muted" style={{ fontSize: 12 }}>Short PnL</span>
                    <span
                      className="font-data"
                      style={{
                        fontSize: 13,
                        color: 'var(--color-loss)',
                      }}
                    >
                      {formatCurrency(
                        assetSessions
                          .filter((s) => s.side === 'short')
                          .reduce((sum, s) => sum + s.netPnl, 0),
                      )}
                    </span>
                  </div>
                  {/* Monthly bars */}
                  <div style={{ marginTop: 'var(--space-2)' }}>
                    <span className="text-muted" style={{ fontSize: 11, marginBottom: 'var(--space-2)', display: 'block' }}>
                      Monthly PnL
                    </span>
                    {monthlyData.slice(-6).map((m) => (
                      <div
                        key={m.month}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: 'var(--space-1) 0',
                          fontSize: 11,
                          borderBottom: '1px solid var(--border-panel)',
                        }}
                      >
                        <span className="font-data" style={{ color: 'var(--text-secondary)' }}>
                          {m.month}
                        </span>
                        <span
                          className="font-data"
                          style={{
                            color:
                              m.value >= 0
                                ? 'var(--color-profit)'
                                : 'var(--color-loss)',
                          }}
                        >
                          {formatCurrency(m.value)}
                        </span>
                        <span className="text-dim" style={{ fontSize: 10 }}>
                          {m.sessions} sessions
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sessions table for this asset */}
          <div className="hud-panel">
            <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
              <span className="hud-panel-title" style={{ marginBottom: 'var(--space-4)', display: 'block' }}>
                Sessions — {selectedAsset.toUpperCase()}
              </span>
              <SessionsTable sessions={assetSessions} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
