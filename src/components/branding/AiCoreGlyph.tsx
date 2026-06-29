interface AiCoreGlyphProps {
  status?: 'connected' | 'offline' | 'needs-key' | 'error' | 'ready';
}

export default function AiCoreGlyph({ status = 'offline' }: AiCoreGlyphProps) {
  const primary = status === 'connected' || status === 'ready'
    ? 'var(--accent-primary, #00d4aa)'
    : status === 'error' ? 'var(--color-loss, #ff4466)'
    : status === 'needs-key' ? 'var(--color-warning, #d4a800)'
    : 'var(--text-dim, #333)';

  const secondary = 'var(--accent-secondary, #00a8cc)';
  const glow = status === 'connected' || status === 'ready' ? 1 : 0.2;

  return (
    <svg
      width="72" height="68" viewBox="0 0 72 68" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`AI ${status}`}
      style={{ display: 'block', margin: '0 auto' }}
    >
      <defs>
        <radialGradient id="eg-core" cx="0.5" cy="0.42" r="0.45">
          <stop offset="0%" stopColor={primary} stopOpacity={0.2 * glow} />
          <stop offset="60%" stopColor={primary} stopOpacity={0.05 * glow} />
          <stop offset="100%" stopColor={primary} stopOpacity="0" />
        </radialGradient>
        <filter id="eg-glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Outer containment frame — hexagonal / angular */}
      <g opacity={0.1}>
        <polygon points="36,2 66,20 66,50 36,66 6,50 6,20"
          fill="none" stroke={primary} strokeWidth="0.4" />
        <polygon points="36,6 62,22 62,48 36,62 10,48 10,22"
          fill="none" stroke={secondary} strokeWidth="0.25" strokeDasharray="2 6" opacity="0.5" />
      </g>

      {/* Outer machine vanes — angular, mechanical */}
      <g opacity={0.15}>
        {[0, 60, 120, 180, 240, 300].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const cx = 36 + 21 * Math.cos(rad);
          const cy = 34 + 14 * Math.sin(rad);
          const dx = 8 * Math.cos(rad);
          const dy = 5.5 * Math.sin(rad);
          return (
            <g key={i}>
              <line x1="36" y1="34" x2={cx + dx} y2={cy + dy}
                stroke={primary} strokeWidth="0.4" opacity="0.3" />
              <polygon
                points={`${cx},${cy} ${cx + dx},${cy + dy} ${cx + dx - dy * 0.3},${cy + dy + dx * 0.3}`}
                fill="none" stroke={secondary} strokeWidth="0.3" opacity="0.25">
                <animate attributeName="opacity" values="0.25;0.4;0.25" dur={`${3 + i * 0.3}s`} repeatCount="indefinite" />
              </polygon>
              <circle cx={cx + dx} cy={cy + dy} r="1.2" fill={primary} opacity="0.25" filter="url(#eg-glow)">
                <animate attributeName="opacity" values="0.25;0.5;0.25" dur={`${2.8 + i * 0.4}s`} repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}
      </g>

      {/* Mid-plate ring — elliptical, engineering feel */}
      <ellipse cx="36" cy="34" rx="15" ry="11" fill="none" stroke={primary} strokeWidth="0.35" opacity={0.15} />
      <ellipse cx="36" cy="34" rx="14" ry="10" fill="none" stroke={secondary} strokeWidth="0.25" opacity={0.1}
        strokeDasharray="4 4 1 4">
        <animateTransform attributeName="transform" type="rotate" from="0 36 34" to="360 36 34" dur="28s" repeatCount="indefinite" />
      </ellipse>

      {/* Inner chamber — diamond / angular */}
      <g>
        <polygon points="36,22 46,34 36,46 26,34"
          fill="url(#eg-core)" stroke={primary} strokeWidth="0.5" opacity={0.3} />
        <polygon points="36,25 43,34 36,43 29,34"
          fill="none" stroke={secondary} strokeWidth="0.35" opacity={0.25}>
          <animateTransform attributeName="transform" type="rotate" from="0 36 34" to="-360 36 34" dur="20s" repeatCount="indefinite" />
        </polygon>
        {/* Inner core pulse */}
        <polygon points="36,28 40,34 36,40 32,34"
          fill={primary} opacity={0.06 * glow} filter="url(#eg-glow)">
          <animate attributeName="opacity" values={0.06 * glow + ';' + 0.15 * glow + ';' + 0.06 * glow} dur="2s" repeatCount="indefinite" />
        </polygon>
        <circle cx="36" cy="34" r="2.5" fill={primary} opacity={0.3 * glow} filter="url(#eg-glow)" />
        <circle cx="36" cy="34" r="1" fill={primary} opacity={0.5 * glow} />
      </g>

      {/* Asymmetric heat fins / field radiators */}
      <g opacity={0.1}>
        {[-1, 0, 1].map((offset, i) => (
          <line key={i} x1={36 + offset * 3} y1="56" x2={36 + offset * 12} y2="65"
            stroke={secondary} strokeWidth="0.35">
            <animate attributeName="opacity" values="0.1;0.2;0.1" dur={`${4 + i * 0.5}s`} repeatCount="indefinite" />
          </line>
        ))}
        {/* Matching upper field radiators */}
        {[-1, 1].map((offset, i) => (
          <line key={`top${i}`} x1={36 + offset * 4} y1="12" x2={36 + offset * 14} y2="3"
            stroke={primary} strokeWidth="0.3" opacity="0.08">
            <animate attributeName="opacity" values="0.08;0.15;0.08" dur={`${5 + i}s`} repeatCount="indefinite" />
          </line>
        ))}
      </g>

      {/* Containment field echo ring */}
      <ellipse cx="36" cy="34" rx="12" ry="8.5" fill="none" stroke={primary} strokeWidth="0.3" opacity="0">
        <animate attributeName="rx" values="5;22;5" dur="5s" repeatCount="indefinite" />
        <animate attributeName="ry" values="3.5;15;3.5" dur="5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.2;0;0" dur="5s" repeatCount="indefinite" />
      </ellipse>

      {/* Subsystem id label */}
      <text x="36" y="66" textAnchor="middle" fontFamily="var(--font-data, monospace)"
        fontSize="4.5" fontWeight="700" letterSpacing="0.35em" fill={primary} opacity="0.25">
        SYS.01
        <animate attributeName="opacity" values="0.25;0.4;0.25" dur="6s" repeatCount="indefinite" />
      </text>

      {/* Pedestal line */}
      <line x1="22" y1="64" x2="50" y2="64" stroke={primary} strokeWidth="0.5" opacity="0.12">
        <animate attributeName="opacity" values="0.12;0.25;0.12" dur="4s" repeatCount="indefinite" />
      </line>

      {/* Decorative signal dots at hex vertices */}
      <g opacity={0.2}>
        {[0, 60, 120, 180, 240, 300].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const cx = 36 + 30 * Math.cos(rad);
          const cy = 34 + 20 * Math.sin(rad);
          return (
            <circle key={i} cx={cx} cy={cy} r="1" fill={primary}>
              <animate attributeName="opacity" values="0.2;0.5;0.2" dur={`${2 + i * 0.5}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
      </g>

      {/* Signal flare — rare burst */}
      <circle cx="36" cy="34" r="2" fill={primary} opacity="0" filter="url(#eg-glow)">
        <animate attributeName="r" values="2;20;2" dur="8s" repeatCount="indefinite" begin="3s" />
        <animate attributeName="opacity" values="0;0.15;0" dur="8s" repeatCount="indefinite" begin="3s" />
      </circle>
    </svg>
  );
}
