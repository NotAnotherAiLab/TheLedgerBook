interface StatusPulseProps {
  active?: boolean;
  color?: string;
  size?: number;
}

export default function StatusPulse({
  active = true,
  color = 'var(--accent-primary, #00d4aa)',
  size = 6,
}: StatusPulseProps) {
  if (!active) return null;
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        boxShadow: `0 0 ${size}px ${color}`,
        animation: 'hud-pulse 2s ease-in-out infinite',
      }}
    />
  );
}
