interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div
      className="hud-panel"
      style={{ maxWidth: 480, margin: '0 auto' }}
    >
      <div
        className="hud-panel-content"
        style={{
          padding: 'var(--space-10) var(--space-6)',
          textAlign: 'center',
        }}
      >
        <p
          className="font-display glow-text"
          style={{
            fontSize: 16,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-3)',
          }}
        >
          {title}
        </p>
        <p
          className="text-muted"
          style={{ fontSize: 13, marginBottom: actionLabel ? 'var(--space-4)' : 0 }}
        >
          {description}
        </p>
        {actionLabel && onAction && (
          <button className="hud-btn-primary" onClick={onAction}>
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
