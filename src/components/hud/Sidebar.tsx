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
import { useSettingsStore } from '@/store/useSettingsStore';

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
  const isConnected = useSettingsStore((s) => s.ollamaConfig.isConnected);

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
      <div style={{ padding: 'var(--space-5) var(--space-4)' }}>
        <svg width="40" height="24" viewBox="0 0 40 24" fill="none">
          <rect x="1" y="1" width="16" height="22" rx="2" stroke="var(--accent-primary)" strokeWidth="1.5" fill="none" />
          <text x="4" y="16" fill="var(--accent-primary)" fontFamily="var(--font-display)" fontSize="12" fontWeight="700">T</text>
          <rect x="22" y="1" width="8" height="22" rx="1" stroke="var(--accent-primary)" strokeWidth="1.5" fill="none" />
          <rect x="33" y="1" width="6" height="22" rx="1" stroke="var(--accent-secondary)" strokeWidth="1.5" fill="none" />
          <text x="24" y="16" fill="var(--accent-secondary)" fontFamily="var(--font-display)" fontSize="8" fontWeight="700">LB</text>
        </svg>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--accent-primary)',
            letterSpacing: '0.1em',
            marginLeft: 8,
          }}
        >
          LEDGER
        </span>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: 'var(--space-2)' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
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

      {/* Ollama status */}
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
            background: isConnected ? 'var(--color-profit)' : 'var(--color-loss)',
            boxShadow: isConnected
              ? '0 0 6px var(--color-profit)'
              : '0 0 6px var(--color-loss)',
            animation: isConnected ? 'pulse-glow 2s ease-in-out infinite' : 'none',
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
          {isConnected ? 'Ollama Online' : 'Ollama Offline'}
        </span>
      </div>
    </aside>
  );
}
