import { useLocation } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useTradeStore } from '@/store/useTradeStore';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/performance': 'Performance Analytics',
  '/assets': 'Asset Breakdown',
  '/journal': 'Trade Journal',
  '/calendar': 'Calendar',
  '/ai': 'AI Coach',
  '/settings': 'Settings',
};

export default function Topbar() {
  const location = useLocation();
  const trades = useTradeStore((s) => s.trades);
  const sessions = useTradeStore((s) => s.sessions);
  const lastImportedAt = useTradeStore((s) => s.lastImportedAt);

  const title = pageTitles[location.pathname] ?? 'TheLedgerBook';

  return (
    <div
      style={{
        height: 56,
        minHeight: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-5)',
        borderBottom: '1px solid var(--border-panel)',
        background: 'var(--bg-base)',
      }}
    >
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--text-primary)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        {title}
      </h1>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-4)',
          fontFamily: 'var(--font-data)',
          fontSize: 11,
          color: 'var(--text-dim)',
        }}
      >
        {trades.length > 0 && (
          <span>
            {trades.length.toLocaleString()} trades · {sessions.length} sessions
          </span>
        )}
        {lastImportedAt && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <RefreshCw size={12} />
            {lastImportedAt.toLocaleTimeString()}
          </span>
        )}
      </div>
    </div>
  );
}
