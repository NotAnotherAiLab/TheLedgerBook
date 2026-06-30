interface CornerBracketsProps {
  size?: number;
  strokeWidth?: number;
  opacity?: number;
  padding?: number;
}

export default function CornerBrackets({
  size = 8,
  strokeWidth = 1,
  opacity = 0.15,
  padding = 0,
}: CornerBracketsProps) {
  return (
    <svg
      width="100%" height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {/* TL */}
      <path d={`M${padding} ${padding + size} v-${size} h${size}`}
        fill="none" stroke="var(--accent-primary, #00d4aa)" strokeWidth={strokeWidth} opacity={opacity} />
      {/* TR */}
      <path d={`M${100 - padding} ${padding + size} v-${size} h-${size}`}
        fill="none" stroke="var(--accent-primary, #00d4aa)" strokeWidth={strokeWidth} opacity={opacity} />
      {/* BL */}
      <path d={`M${padding} ${100 - padding - size} v${size} h${size}`}
        fill="none" stroke="var(--accent-primary, #00d4aa)" strokeWidth={strokeWidth} opacity={opacity} />
      {/* BR */}
      <path d={`M${100 - padding} ${100 - padding - size} v${size} h-${size}`}
        fill="none" stroke="var(--accent-primary, #00d4aa)" strokeWidth={strokeWidth} opacity={opacity} />
    </svg>
  );
}
