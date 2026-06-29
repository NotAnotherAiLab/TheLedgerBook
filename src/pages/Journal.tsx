import { useState, useMemo } from 'react';
import { useTradeStore } from '@/store/useTradeStore';
import { exportSessionsToCsv, exportTradesToCsv } from '@/utils/csvExport';
import PageHeader from '@/components/common/PageHeader';
import SessionsTable from '@/components/tables/SessionsTable';
import RawTradesTable from '@/components/tables/RawTradesTable';
import EmptyState from '@/components/common/EmptyState';

export default function Journal() {
  const trades = useTradeStore((s) => s.trades);
  const sessions = useTradeStore((s) => s.sessions);

  const [filterAsset, setFilterAsset] = useState('');
  const [filterSide, setFilterSide] = useState<'all' | 'long' | 'short'>('all');
  const [filterOutcome, setFilterOutcome] = useState<'all' | 'win' | 'loss'>('all');
  const [searchText, setSearchText] = useState('');
  const [showRawTrades, setShowRawTrades] = useState(false);

  const assets = useMemo(
    () => [...new Set(sessions.map((s) => s.asset))].sort(),
    [sessions],
  );

  const filtered = useMemo(() => {
    let result = sessions;

    if (filterAsset) result = result.filter((s) => s.asset === filterAsset);
    if (filterSide !== 'all') result = result.filter((s) => s.side === filterSide);
    if (filterOutcome === 'win') result = result.filter((s) => s.netPnl > 0);
    if (filterOutcome === 'loss') result = result.filter((s) => s.netPnl < 0);
    if (searchText) {
      const lower = searchText.toLowerCase();
      result = result.filter(
        (s) =>
          s.asset.toLowerCase().includes(lower) ||
          s.sessionId.toLowerCase().includes(lower),
      );
    }

    return result;
  }, [sessions, filterAsset, filterSide, filterOutcome, searchText]);

  if (trades.length === 0) {
    return (
      <EmptyState
        title="No Trade Data"
        description="Import a CSV to see your trade journal"
        actionLabel="Open Settings"
        onAction={() => window.location.hash = '#/settings'}
      />
    );
  }

  return (
    <div className="animate-panel-enter">
      <PageHeader
        title="Trade Journal"
        description="All sessions with full fidelity"
        rightSlot={
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <button className="hud-btn-ghost" onClick={() => {
              const f = sessions.filter((s) => {
                if (filterAsset) return s.asset === filterAsset;
                return true;
              });
              exportSessionsToCsv(f);
            }} style={{ fontSize: 11 }}>
              ⬇ Sessions CSV
            </button>
            <button className="hud-btn-ghost" onClick={() => exportTradesToCsv(trades)} style={{ fontSize: 11 }}>
              ⬇ Trades CSV
            </button>
          </div>
        }
      />

      {/* Filter toolbar */}
      <div
        className="hud-panel"
        style={{ marginBottom: 'var(--space-4)' }}
      >
        <div
          className="hud-panel-content"
          style={{
            padding: 'var(--space-3) var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
          }}
        >
          {/* Asset filter */}
          <select
            value={filterAsset}
            onChange={(e) => setFilterAsset(e.target.value)}
            style={{
              padding: 'var(--space-1) var(--space-3)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-panel)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-data)',
              fontSize: 12,
              outline: 'none',
            }}
          >
            <option value="">All Assets</option>
            {assets.map((a) => (
              <option key={a} value={a}>
                {a.toUpperCase()}
              </option>
            ))}
          </select>

          {/* Side filter */}
          <div style={{ display: 'flex', gap: 4 }}>
            {(['all', 'long', 'short'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterSide(s)}
                style={{
                  padding: '2px 10px',
                  fontSize: 11,
                  fontFamily: 'var(--font-ui)',
                  fontWeight: filterSide === s ? 600 : 400,
                  border: `1px solid ${
                    filterSide === s ? 'var(--accent-primary)' : 'var(--border-panel)'
                  }`,
                  borderRadius: 'var(--radius-sm)',
                  background:
                    filterSide === s
                      ? 'var(--accent-primary-glow)'
                      : 'transparent',
                  color:
                    filterSide === s
                      ? 'var(--accent-primary)'
                      : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {s === 'all' ? 'All' : s.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Outcome filter */}
          <div style={{ display: 'flex', gap: 4 }}>
            {(['all', 'win', 'loss'] as const).map((o) => (
              <button
                key={o}
                onClick={() => setFilterOutcome(o)}
                style={{
                  padding: '2px 10px',
                  fontSize: 11,
                  fontFamily: 'var(--font-ui)',
                  fontWeight: filterOutcome === o ? 600 : 400,
                  border: `1px solid ${
                    filterOutcome === o ? 'var(--accent-primary)' : 'var(--border-panel)'
                  }`,
                  borderRadius: 'var(--radius-sm)',
                  background:
                    filterOutcome === o
                      ? 'var(--accent-primary-glow)'
                      : 'transparent',
                  color:
                    filterOutcome === o
                      ? 'var(--accent-primary)'
                      : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {o === 'all' ? 'All' : o === 'win' ? 'Wins' : 'Losses'}
              </button>
            ))}
          </div>

          {/* Search */}
          <input
            type="text"
            placeholder="Search..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{
              padding: 'var(--space-1) var(--space-3)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-panel)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-data)',
              fontSize: 12,
              outline: 'none',
              width: 160,
            }}
          />

          <span style={{ fontSize: 11, color: 'var(--text-dim)', marginLeft: 'auto' }}>
            {filtered.length} / {sessions.length} sessions
          </span>
        </div>
      </div>

      {/* Sessions table */}
      <div className="hud-panel" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="hud-panel-content" style={{ padding: 'var(--space-4)' }}>
          <SessionsTable sessions={filtered} />
        </div>
      </div>

      {/* Raw trades toggle */}
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <button
          className="hud-btn-ghost"
          onClick={() => setShowRawTrades(!showRawTrades)}
        >
          {showRawTrades ? '▼' : '▶'} Raw Trades ({trades.length.toLocaleString()})
        </button>
      </div>

      {showRawTrades && (
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-4)' }}>
            <RawTradesTable trades={trades} />
          </div>
        </div>
      )}
    </div>
  );
}
