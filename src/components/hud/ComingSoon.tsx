interface ComingSoonProps {
  page: string;
}

const features: Record<string, string[]> = {
  'Performance Analytics': [
    'Time-of-day heatmap',
    'Hold time vs PnL scatter',
    'Session distribution histogram',
    'Streak analysis',
    'Fee analysis',
    'Long/Short comparison',
  ],
  'Asset Breakdown': [
    'Multi-select asset chips',
    'Per-asset deep dive',
    'Asset correlation heatmap',
    'Long vs Short metrics',
  ],
  'Trade Journal': [
    'Full sessions table with sorting',
    'Individual fill expansion',
    'Session tagging & notes',
    'Raw trades table',
    'AI commentary (Phase 4)',
  ],
  Calendar: [
    'Monthly calendar view',
    'Daily PnL badges',
    'Day detail drawer',
    'Weekly summary panel',
  ],
  'AI Coach': [
    '8 heuristic pattern detectors',
    'Session AI commentary',
    'Daily summary generation',
    'AI Chat interface',
    'Risk coach alerts',
  ],
};

export default function ComingSoon({ page }: ComingSoonProps) {
  const items = features[page] ?? [];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: 'var(--space-6)',
      }}
    >
      <div
        className="hud-panel"
        style={{ maxWidth: 480, width: '100%', padding: 'var(--space-8)' }}
      >
        <div className="hud-panel-content" style={{ textAlign: 'center' }}>
          <span
            className="font-display glow-text"
            style={{
              fontSize: 14,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            Phase 2-4
          </span>
          <h2
            className="font-display"
            style={{
              fontSize: 24,
              marginTop: 'var(--space-3)',
              color: 'var(--text-primary)',
            }}
          >
            {page}
          </h2>
          <p
            className="text-muted"
            style={{ marginTop: 'var(--space-2)', fontSize: 13 }}
          >
            Coming in a future phase. Here's what will be here:
          </p>

          <ul
            style={{
              marginTop: 'var(--space-4)',
              listStyle: 'none',
              textAlign: 'left',
            }}
          >
            {items.map((item) => (
              <li
                key={item}
                className="text-muted"
                style={{
                  padding: 'var(--space-2) 0',
                  fontSize: 13,
                  borderBottom: '1px solid var(--border-panel)',
                }}
              >
                <span style={{ color: 'var(--accent-primary)', marginRight: 8 }}>
                  ›
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
