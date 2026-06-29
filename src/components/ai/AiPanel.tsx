interface AiPanelProps {
  title?: string;
  children: React.ReactNode;
  accent?: 'ai' | 'default';
}

export default function AiPanel({
  title,
  children,
  accent = 'ai',
}: AiPanelProps) {
  return (
    <div
      className="hud-panel"
      style={{
        borderColor:
          accent === 'ai' ? 'var(--accent-ai-glow)' : undefined,
      }}
    >
      <div
        className="hud-panel-content"
        style={{ padding: 'var(--space-5)' }}
      >
        {title && (
          <div
            className="hud-panel-title"
            style={{
              marginBottom: 'var(--space-4)',
              color:
                accent === 'ai'
                  ? 'var(--accent-ai)'
                  : undefined,
            }}
          >
            {title}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
