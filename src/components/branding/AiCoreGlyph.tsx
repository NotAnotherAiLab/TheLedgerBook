interface AiCoreGlyphProps {
  status?: 'connected' | 'offline' | 'needs-key' | 'error' | 'ready';
}

export default function AiCoreGlyph({ status = 'offline' }: AiCoreGlyphProps) {
  const accentColor = status === 'connected' || status === 'ready'
    ? 'var(--accent-primary, #00d4aa)'
    : status === 'error'
      ? 'var(--color-loss, #ff4466)'
      : 'var(--text-dim, #555)';

  return (
    <svg
      width="48" height="48" viewBox="0 0 48 48" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`AI ${status}`}
      style={{ display: 'block', margin: '0 auto' }}
    >
      <defs>
        <filter id="core-glow">
          <feGaussianBlur stdDeviation="1" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer ring */}
      <circle cx="24" cy="24" r="20" stroke={accentColor} strokeWidth="0.5" fill="none" opacity="0.15" />
      <circle cx="24" cy="24" r="20" stroke={accentColor} strokeWidth="1" fill="none" opacity="0.3" strokeDasharray="8 4 4 4">
        <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="20s" repeatCount="indefinite" />
      </circle>

      {/* Mid ring */}
      <circle cx="24" cy="24" r="14" stroke={accentColor} strokeWidth="0.5" fill="none" opacity="0.25">
        <animate attributeName="opacity" values="0.25;0.4;0.25" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="24" cy="24" r="14" stroke={accentColor} strokeWidth="0.5" fill="none" opacity="0.15" strokeDasharray="3 6">
        <animateTransform attributeName="transform" type="rotate" from="360 24 24" to="0 24 24" dur="15s" repeatCount="indefinite" />
      </circle>

      {/* Inner core */}
      <circle cx="24" cy="24" r="5" fill={accentColor} opacity="0.15" filter="url(#core-glow)">
        <animate attributeName="r" values="5;6;5" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.15;0.25;0.15" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="24" cy="24" r="2" fill={accentColor} opacity="0.5" filter="url(#core-glow)" />

      {/* Orbit marks */}
      {[0, 90, 180, 270].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const cx = 24 + 10 * Math.cos(rad);
        const cy = 24 + 10 * Math.sin(rad);
        return (
          <circle key={i} cx={cx} cy={cy} r="1.5" fill={accentColor} opacity="0.3">
            <animate attributeName="opacity" values="0.3;0.6;0.3" dur={`${2 + i * 0.5}s`} repeatCount="indefinite" />
          </circle>
        );
      })}

      {/* Scan arc */}
      <path
        d="M4 24 A20 20 0 0 1 44 24"
        stroke={accentColor}
        strokeWidth="0.5"
        fill="none"
        opacity="0.2"
      >
        <animate attributeName="opacity" values="0.2;0.4;0.2" dur="4s" repeatCount="indefinite" />
      </path>

      {/* Crosshairs */}
      <line x1="24" y1="1" x2="24" y2="8" stroke={accentColor} strokeWidth="0.5" opacity="0.2" />
      <line x1="24" y1="40" x2="24" y2="47" stroke={accentColor} strokeWidth="0.5" opacity="0.2" />
      <line x1="1" y1="24" x2="8" y2="24" stroke={accentColor} strokeWidth="0.5" opacity="0.2" />
      <line x1="40" y1="24" x2="47" y2="24" stroke={accentColor} strokeWidth="0.5" opacity="0.2" />
    </svg>
  );
}
