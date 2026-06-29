interface AiStatusBadgeProps {
  isConnected: boolean;
  isLoading: boolean;
  model?: string;
  size?: 'sm' | 'md';
}

export default function AiStatusBadge({
  isConnected,
  isLoading,
  model,
  size = 'sm',
}: AiStatusBadgeProps) {
  const color = isConnected
    ? 'var(--color-profit)'
    : isLoading
      ? 'var(--accent-secondary)'
      : 'var(--color-loss)';
  const label = isConnected
    ? 'CONNECTED'
    : isLoading
      ? 'CONNECTING'
      : 'OFFLINE';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        fontSize: size === 'sm' ? 10 : 11,
        fontFamily: 'var(--font-ui)',
        fontWeight: 600,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color,
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: color,
          boxShadow: `0 0 4px ${color}`,
          animation:
            isLoading || isConnected
              ? 'pulse-glow 2s ease-in-out infinite'
              : 'none',
        }}
      />
      {label}
      {model && (
        <span style={{ fontWeight: 400, color: 'var(--text-dim)' }}>
          ({model})
        </span>
      )}
    </div>
  );
}
