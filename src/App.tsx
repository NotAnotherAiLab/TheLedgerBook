import { lazy, Suspense, useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Shell from '@/components/hud/Shell';
import Dashboard from '@/pages/Dashboard';
import Settings from '@/pages/Settings';
import ShortcutHelpModal from '@/components/common/ShortcutHelpModal';
import { useGlobalShortcuts } from '@/hooks/useKeyboardShortcuts';
import { exportSessionsToCsv, exportTradesToCsv } from '@/utils/csvExport';
import { useTradeStore } from '@/store/useTradeStore';

const Assets = lazy(() => import('@/pages/Assets'));
const Journal = lazy(() => import('@/pages/Journal'));
const Calendar = lazy(() => import('@/pages/Calendar'));
const Performance = lazy(() => import('@/pages/Performance'));
const AICoach = lazy(() => import('@/pages/AICoach'));

function PageFallback() {
  return (
    <div style={{ padding: 'var(--space-10)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <div className="skeleton-shimmer" style={{ height: 32, width: '40%', borderRadius: 'var(--radius-sm)' }} />
      <div className="skeleton-shimmer" style={{ height: 200, borderRadius: 'var(--radius-md)' }} />
    </div>
  );
}

function AppRoutes() {
  const [showHelp, setShowHelp] = useState(false);
  const sessions = useTradeStore((s) => s.sessions);
  const trades = useTradeStore((s) => s.trades);

  const shortcuts = useGlobalShortcuts(
    () => setShowHelp((v) => !v),
    sessions.length > 0 ? () => exportSessionsToCsv(sessions) : null,
    trades.length > 0 ? () => exportTradesToCsv(trades) : null,
  );

  return (
    <>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/ai" element={<AICoach />} />
        </Routes>
      </Suspense>
      {showHelp && (
        <ShortcutHelpModal
          shortcuts={shortcuts}
          onClose={() => setShowHelp(false)}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Shell>
        <AppRoutes />
      </Shell>
    </HashRouter>
  );
}
