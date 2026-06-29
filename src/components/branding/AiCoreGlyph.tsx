interface AiCoreGlyphProps {
  status?: 'connected' | 'offline' | 'needs-key' | 'error' | 'ready';
}

export default function AiCoreGlyph({ status = 'offline' }: AiCoreGlyphProps) {
  const accent = status === 'connected' || status === 'ready'
    ? 'var(--accent-primary, #00d4aa)'
    : status === 'error'
      ? 'var(--color-loss, #ff4466)'
      : 'var(--text-dim, #444)';

  const glow = status === 'connected' || status === 'ready' ? 1 : 0.3;

  return (
    <svg
      width="64" height="56" viewBox="0 0 64 56" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`AI ${status}`}
      style={{ display: 'block', margin: '0 auto' }}
    >
      <defs>
        <radialGradient id="cg-core" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={accent} stopOpacity={0.15 * glow} />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <filter id="cg-glow">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Outer orbit ring */}
      <ellipse cx="32" cy="28" rx="26" ry="22" stroke={accent} strokeWidth="0.4" fill="none" opacity={0.12} />
      <ellipse cx="32" cy="28" rx="26" ry="22" stroke={accent} strokeWidth="0.6" fill="none" opacity={0.2}
        strokeDasharray="6 5 3 5">
        <animateTransform attributeName="transform" type="rotate" from="0 32 28" to="360 32 28" dur="24s" repeatCount="indefinite" />
      </ellipse>

      {/* Mid ring — counter-rotating */}
      <ellipse cx="32" cy="28" rx="18" ry="15" stroke={accent} strokeWidth="0.5" fill="none" opacity={0.2}>
        <animateTransform attributeName="transform" type="rotate" from="360 32 28" to="0 32 28" dur="18s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="32" cy="28" rx="18" ry="15" stroke={accent} strokeWidth="0.3" fill="none" opacity={0.15}
        strokeDasharray="2 8">
        <animateTransform attributeName="transform" type="rotate" from="0 32 28" to="-360 32 28" dur="22s" repeatCount="indefinite" />
      </ellipse>

      {/* Reactor petals */}
      {[0, 72, 144, 216, 288].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const cx = 32 + 11 * Math.cos(rad);
        const cy = 28 + 9.5 * Math.sin(rad);
        return (
          <g key={i}>
            <line x1={32} y1={28} x2={cx} y2={cy} stroke={accent} strokeWidth="0.3" opacity={0.2} />
            <circle cx={cx} cy={cy} r="2.5" fill="none" stroke={accent} strokeWidth="0.5" opacity={0.3}>
              <animate attributeName="opacity" values="0.3;0.55;0.3" dur={`${2.5 + i * 0.4}s`} repeatCount="indefinite" />
            </circle>
            <circle cx={cx} cy={cy} r="0.8" fill={accent} opacity={0.4} filter="url(#cg-glow)">
              <animate attributeName="opacity" values="0.4;0.7;0.4" dur={`${2.5 + i * 0.4}s`} repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}

      {/* Inner engine chamber */}
      <ellipse cx="32" cy="28" rx="8" ry="7" fill="url(#cg-core)" stroke={accent} strokeWidth="0.4" opacity={0.3} />
      <ellipse cx="32" cy="28" rx="6" ry="5" fill="none" stroke={accent} strokeWidth="0.5" opacity={0.35}>
        <animateTransform attributeName="transform" type="rotate" from="0 32 28" to="360 32 28" dur="12s" repeatCount="indefinite" />
      </ellipse>

      {/* Core pulse */}
      <circle cx="32" cy="28" r="3" fill={accent} opacity={0.08} filter="url(#cg-glow)">
        <animate attributeName="r" values="3;4.5;3" dur="2.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.08;0.18;0.08" dur="2.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="32" cy="28" r="1.5" fill={accent} opacity={0.4 * glow} filter="url(#cg-glow)" />

      {/* Scan fins */}
      <g opacity={0.15}>
        <path d="M6 28 L32 28" stroke={accent} strokeWidth="0.3">
          <animate attributeName="opacity" values="0.15;0.3;0.15" dur="4s" repeatCount="indefinite" />
        </path>
        <path d="M58 28 L32 28" stroke={accent} strokeWidth="0.3">
          <animate attributeName="opacity" values="0.15;0.25;0.15" dur="3.5s" repeatCount="indefinite" />
        </path>
      </g>

      {/* Registration crosshairs */}
      <g opacity={0.12}>
        <line x1="32" y1="1" x2="32" y2="8" stroke={accent} strokeWidth="0.3" />
        <line x1="32" y1="48" x2="32" y2="55" stroke={accent} strokeWidth="0.3" />
        <line x1="2" y1="28" x2="9" y2="28" stroke={accent} strokeWidth="0.3" />
        <line x1="55" y1="28" x2="62" y2="28" stroke={accent} strokeWidth="0.3" />
      </g>

      {/* Pedestal base line */}
      <rect x="22" y="52" width="20" height="1" rx="0.5" fill={accent} opacity={0.15}>
        <animate attributeName="opacity" values="0.15;0.25;0.15" dur="5s" repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
