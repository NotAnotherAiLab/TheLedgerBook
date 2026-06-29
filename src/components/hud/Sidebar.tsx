import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Coins,
  BookOpen,
  CalendarDays,
  Brain,
  Settings,
} from 'lucide-react';
import { useAiStore } from '@/store/useAiStore';
import { computeAiStatus, AI_STATUS_LABELS } from '@/ai/modelCatalog';
import { PROVIDER_PRESETS } from '@/ai/providers';
import LedgerWordmark from '@/components/branding/LedgerWordmark';
import AiCoreGlyph from '@/components/branding/AiCoreGlyph';

function getRequiresKey(providerType: string): boolean {
  const preset = Object.values(PROVIDER_PRESETS).find(
    (p) => p.type === providerType,
  );
  return preset?.requiresKey ?? false;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/performance', icon: BarChart3, label: 'Performance' },
  { to: '/assets', icon: Coins, label: 'Assets' },
  { to: '/journal', icon: BookOpen, label: 'Journal' },
  { to: '/calendar', icon: CalendarDays, label: 'Calendar' },
  { to: '/ai', icon: Brain, label: 'AI Coach' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const selectedProvider = useAiStore((s) => s.selectedProvider);
  const isConnected = useAiStore((s) => s.isConnected);
  const connectionError = useAiStore((s) => s.connectionError);
  const apiKey = useAiStore((s) => s.providerConfig.apiKey);

  const status = computeAiStatus({
    providerType: selectedProvider,
    isConnected,
    connectionError,
    apiKey: apiKey ?? null,
    requiresKey: getRequiresKey(selectedProvider),
  });

  const statusLabel = AI_STATUS_LABELS[status];
  const statusColor = status === 'connected' || status === 'ready'
    ? 'var(--color-profit)'
    : status === 'error' || status === 'offline'
      ? 'var(--color-loss)'
      : 'var(--color-warning)';
  const glowing = status === 'connected' || status === 'ready';

  return (
    <aside
      style={{
        width: 220,
        minWidth: 220,
        background: 'var(--bg-base)',
        borderRight: '1px solid var(--border-panel)',
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
      }}
    >
      {/* Logo */}
      <div style={{ padding: 'var(--space-5) var(--space-4) var(--space-3)' }}>
        <LedgerWordmark />
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: 'var(--space-2)' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `nav-beam-item${isActive ? ' nav-beam-item--active' : ''}`
            }
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              padding: 'var(--space-2) var(--space-3)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 2,
              textDecoration: 'none',
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              background: isActive ? 'var(--accent-primary-glow)' : 'transparent',
              borderLeft: isActive ? '2px solid var(--accent-primary)' : '2px solid transparent',
              fontFamily: 'var(--font-ui)',
              fontSize: 13,
              fontWeight: 500,
              transition: 'all 120ms ease-out',
            })}
          >
            <item.icon size={17} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Core glyph */}
      <div style={{ padding: 'var(--space-2) var(--space-4) 0', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', transform: 'scale(1.35)', transformOrigin: 'center center' }}>
          <AiCoreGlyph status={status} />
        </div>
      </div>

      {/* AI status */}
      <div
        style={{
          padding: 'var(--space-4)',
          borderTop: '1px solid var(--border-panel)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: statusColor,
            boxShadow: `0 0 6px ${statusColor}`,
            animation: glowing ? 'pulse-glow 2s ease-in-out infinite' : 'none',
          }}
        />
        <span
          style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 11,
            color: 'var(--text-dim)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {statusLabel}
        </span>
        <span style={{
          fontFamily: 'var(--font-data)',
          fontSize: 8,
          color: 'var(--text-dim)',
          marginLeft: 'auto',
        }}>
          {selectedProvider === 'ollama' ? 'ollama' : selectedProvider}
        </span>
      </div>
    </aside>
  );
}
