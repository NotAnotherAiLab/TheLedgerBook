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
  const alpha = status === 'connected' || status === 'ready' ? 1 : 0.25;

  return (
    <svg
      width="96" height="96" viewBox="0 0 96 96" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`AI ${status}`}
      style={{ display: 'block', margin: '0 auto' }}
    >
      <defs>
        <radialGradient id="seal-core" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={primary} stopOpacity={0.25 * alpha} />
          <stop offset="50%" stopColor={primary} stopOpacity={0.08 * alpha} />
          <stop offset="100%" stopColor={primary} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="seal-ring" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={primary} stopOpacity="0" />
          <stop offset="70%" stopColor={primary} stopOpacity={0.12 * alpha} />
          <stop offset="100%" stopColor={primary} stopOpacity={0.22 * alpha} />
        </radialGradient>
        <filter id="seal-glow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* OUTER CONTAINMENT — angular frame, not circular */}
      <g opacity={0.12}>
        <polygon points="48,4 88,28 88,68 48,92 8,68 8,28"
          fill="none" stroke={primary} strokeWidth="0.5" />
        <polygon points="48,9 83,30 83,66 48,87 13,66 13,30"
          fill="none" stroke={secondary} strokeWidth="0.35" strokeDasharray="3 6" opacity="0.5" />
        {/* Inner frame */}
        <polygon points="48,14 78,32 78,64 48,82 18,64 18,32"
          fill="none" stroke={primary} strokeWidth="0.25" opacity="0.3" />
      </g>

      {/* Ring gradient field */}
      <circle cx="48" cy="48" r="32" fill="url(#seal-ring)" opacity={0.15}>
        <animate attributeName="opacity" values={0.15 + ';' + 0.22 + ';' + 0.15} dur="3s" repeatCount="indefinite" />
      </circle>

      {/* OUTER BLADES — 8 angular machine vanes */}
      <g opacity={0.18}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const inner = 24;
          const outer = 44;
          const spread = 7;
          const x1 = 48 + inner * Math.cos(rad);
          const y1 = 48 + inner * Math.sin(rad);
          const x2 = 48 + outer * Math.cos(rad);
          const y2 = 48 + outer * Math.sin(rad);
          // Blade tip spread
          const tx1 = 48 + (outer + 3) * Math.cos(rad - spread * Math.PI / 180);
          const ty1 = 48 + (outer + 3) * Math.sin(rad - spread * Math.PI / 180);
          const tx2 = 48 + (outer + 3) * Math.cos(rad + spread * Math.PI / 180);
          const ty2 = 48 + (outer + 3) * Math.sin(rad + spread * Math.PI / 180);
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={primary} strokeWidth="0.5" opacity="0.25" />
              <polygon points={`${x2},${y2} ${tx1},${ty1} ${tx2},${ty2}`}
                fill="none" stroke={secondary} strokeWidth="0.35" opacity="0.2">
                <animate attributeName="opacity" values="0.2;0.35;0.2" dur={`${3 + i * 0.25}s`} repeatCount="indefinite" />
              </polygon>
              <circle cx={x2} cy={y2} r="1.5" fill="none" stroke={primary} strokeWidth="0.4" opacity="0.3">
                <animate attributeName="opacity" values="0.3;0.55;0.3" dur={`${2.5 + i * 0.3}s`} repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}
      </g>

      {/* MID RING — rotating segmented */}
      <circle cx="48" cy="48" r="20" fill="none" stroke={primary} strokeWidth="0.4" opacity={0.15} />
      <circle cx="48" cy="48" r="19" fill="none" stroke={secondary} strokeWidth="0.3" opacity={0.12}
        strokeDasharray="5 4 2 4">
        <animateTransform attributeName="transform" type="rotate" from="0 48 48" to="360 48 48" dur="22s" repeatCount="indefinite" />
      </circle>
      <circle cx="48" cy="48" r="18" fill="none" stroke={primary} strokeWidth="0.25" opacity={0.08}
        strokeDasharray="1 10">
        <animateTransform attributeName="transform" type="rotate" from="360 48 48" to="0 48 48" dur="18s" repeatCount="indefinite" />
      </circle>

      {/* CORE CHAMBER — hexagonal */}
      <g>
        <polygon points="48,28 60,36 60,60 48,68 36,60 36,36"
          fill="url(#seal-core)" stroke={primary} strokeWidth="0.6" opacity={0.3} />
        <polygon points="48,32 57,38 57,58 48,64 39,58 39,38"
          fill="none" stroke={secondary} strokeWidth="0.4" opacity={0.25}>
          <animateTransform attributeName="transform" type="rotate" from="0 48 48" to="-360 48 48" dur="16s" repeatCount="indefinite" />
        </polygon>
        {/* Inner diamond */}
        <polygon points="48,37 54,48 48,59 42,48"
          fill="none" stroke={primary} strokeWidth="0.5" opacity={0.3}>
          <animate attributeName="opacity" values="0.3;0.5;0.3" dur="2.5s" repeatCount="indefinite" />
        </polygon>
        {/* Core */}
        <circle cx="48" cy="48" r="5" fill={primary} opacity={0.06 * alpha} filter="url(#seal-glow)">
          <animate attributeName="r" values="5;7;5" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values={0.06 * alpha + ';' + 0.14 * alpha + ';' + 0.06 * alpha} dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="48" cy="48" r="2.5" fill={primary} opacity={0.35 * alpha} filter="url(#seal-glow)" />
        <circle cx="48" cy="48" r="1.2" fill={primary} opacity={0.55 * alpha} />
      </g>

      {/* ASYMMETRIC FIELD RADIATORS */}
      <g opacity={0.12}>
        {/* Bottom: 3 angled heat fins */}
        {[-1.5, 0, 1.5].map((offset, i) => (
          <line key={`bf${i}`} x1={48 + offset * 2} y1="82" x2={48 + offset * 14} y2="94"
            stroke={secondary} strokeWidth="0.5">
            <animate attributeName="opacity" values="0.12;0.25;0.12" dur={`${4 + i * 0.5}s`} repeatCount="indefinite" />
          </line>
        ))}
        {/* Top: 2 angled fins */}
        {[-1, 1].map((offset, i) => (
          <line key={`tf${i}`} x1={48 + offset * 3} y1="14" x2={48 + offset * 18} y2="2"
            stroke={primary} strokeWidth="0.4">
            <animate attributeName="opacity" values="0.08;0.18;0.08" dur={`${5 + i}s`} repeatCount="indefinite" />
          </line>
        ))}
      </g>

      {/* ECHO RING — containment pulse */}
      <circle cx="48" cy="48" r="18" fill="none" stroke={primary} strokeWidth="0.4" opacity="0">
        <animate attributeName="r" values="8;38;8" dur="5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.2;0;0" dur="5s" repeatCount="indefinite" />
      </circle>

      {/* SUBSYSTEM LABEL */}
      <text x="48" y="95" textAnchor="middle" fontFamily="var(--font-data, monospace)"
        fontSize="5.5" fontWeight="700" letterSpacing="0.4em" fill={primary} opacity="0.3">
        SYS.01
        <animate attributeName="opacity" values="0.3;0.5;0.3" dur="5s" repeatCount="indefinite" />
      </text>

      {/* PEDESTAL LINE */}
      <line x1="28" y1="92" x2="68" y2="92" stroke={primary} strokeWidth="0.6" opacity="0.15">
        <animate attributeName="opacity" values="0.15;0.3;0.15" dur="3s" repeatCount="indefinite" />
      </line>

      {/* HEX VERTEX DOTS */}
      <g opacity={0.25}>
        {[0, 60, 120, 180, 240, 300].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          return (
            <circle key={i} cx={48 + 40 * Math.cos(rad)} cy={48 + 27 * Math.sin(rad)} r="1.2" fill={primary}>
              <animate attributeName="opacity" values="0.25;0.55;0.25" dur={`${2 + i * 0.4}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
      </g>

      {/* RARE SIGNAL FLARE */}
      <circle cx="48" cy="48" r="3" fill={primary} opacity="0" filter="url(#seal-glow)">
        <animate attributeName="r" values="3;30;3" dur="9s" repeatCount="indefinite" begin="4s" />
        <animate attributeName="opacity" values="0;0.2;0" dur="9s" repeatCount="indefinite" begin="4s" />
      </circle>

      {/* ROTATING OUTER SEGMENT ARC */}
      <path d="M8 28 A40 27 0 0 1 88 28" stroke={primary} strokeWidth="0.3" fill="none" opacity="0.1">
        <animate attributeName="opacity" values="0.1;0.2;0.1" dur="6s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}
