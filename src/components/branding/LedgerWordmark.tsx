export default function LedgerWordmark() {
  return (
    <svg
      width="164" height="50" viewBox="0 0 164 50" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="TheLedgerBook"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="lw-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent-primary, #00d4aa)" />
          <stop offset="60%" stopColor="var(--accent-secondary, #00a8cc)" />
          <stop offset="100%" stopColor="var(--accent-primary, #00d4aa)" />
        </linearGradient>
        <linearGradient id="lw-fracture" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-primary, #00d4aa)" stopOpacity="0.3" />
          <stop offset="30%" stopColor="var(--accent-secondary, #00a8cc)" stopOpacity="0" />
          <stop offset="70%" stopColor="var(--accent-primary, #00d4aa)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--accent-secondary, #00a8cc)" stopOpacity="0.2" />
        </linearGradient>
        <filter id="lw-glow">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="lw-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
          <feBlend in="SourceGraphic" in2="gray" mode="screen" result="blended" />
        </filter>
      </defs>

      {/* Blueprint scaffold */}
      <g opacity="0.06">
        <rect x="1" y="2" width="162" height="46" fill="none" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.3" strokeDasharray="2 4" rx="1" />
        <line x1="1" y1="14" x2="163" y2="14" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.2" />
        <line x1="1" y1="30" x2="163" y2="30" stroke="var(--accent-secondary, #00a8cc)" strokeWidth="0.2" />
        <line x1="1" y1="40" x2="163" y2="40" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.15" />
      </g>

      {/* Registration corners */}
      <g opacity="0.15">
        <path d="M3 3v6h6" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.5" fill="none" />
        <path d="M161 3v6h-6" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.5" fill="none" />
        <path d="M3 47v-6h6" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.5" fill="none" />
        <path d="M161 47v-6h-6" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.5" fill="none" />
      </g>

      {/* Ghost layer — phase-shifted behind main text */}
      <text x="27" y="22" fontFamily="var(--font-display, monospace)" fontSize="12.5" fontWeight="700"
        letterSpacing="0.22em" fill="none" stroke="var(--accent-secondary, #00a8cc)" strokeWidth="0.4" opacity="0">
        THE LEDGER BOOK
        <animate attributeName="opacity" values="0;0.1;0.12;0.06;0" dur="8s" repeatCount="indefinite" />
        <animate attributeName="x" values="27;28;27" dur="8s" repeatCount="indefinite" />
      </text>

      {/* Split-channel red offset */}
      <text x="27" y="22" fontFamily="var(--font-display, monospace)" fontSize="12.5" fontWeight="700"
        letterSpacing="0.22em" fill="none" stroke="var(--color-loss, #ff4466)" strokeWidth="0.25" opacity="0">
        <animate attributeName="opacity" values="0;0;0.04;0.07;0;0;0" dur="14s" repeatCount="indefinite" />
        <animate attributeName="x" values="27;29;27" dur="14s" repeatCount="indefinite" />
        THE LEDGER BOOK
      </text>

      {/* Main text — segmented: THE */}
      <text x="27" y="22" fontFamily="var(--font-display, monospace)" fontSize="12.5" fontWeight="700"
        letterSpacing="0.22em" fill="url(#lw-grad)" filter="url(#lw-glow)">
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.7">T</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.75">H</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.7">E</tspan>
        <tspan fill="var(--accent-secondary, #00a8cc)"> </tspan>
        <tspan fill="var(--accent-primary, #00d4aa)">L</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)">E</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)">D</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)">G</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)">E</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)">R</tspan>
        <tspan fill="var(--accent-secondary, #00a8cc)"> </tspan>
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.6">B</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.65">O</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.6">O</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.7">K</tspan>
      </text>

      {/* Sub-label: BOOK as a module tag */}
      <text x="101" y="38" fontFamily="var(--font-data, monospace)" fontSize="7.5" fontWeight="600"
        letterSpacing="0.4em" fill="var(--accent-primary, #00d4aa)" opacity="0.45">
        BOOK
        <animate attributeName="opacity" values="0.45;0.6;0.45" dur="3.5s" repeatCount="indefinite" />
      </text>

      {/* Module bracket around BOOK */}
      <g opacity="0.12">
        <rect x="97" y="32" width="42" height="10" fill="none" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.3" rx="0.5" />
        <line x1="97" y1="36" x2="100" y2="36" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.3" />
        <line x1="136" y1="36" x2="139" y2="36" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.3" />
      </g>

      {/* Leading scaffold bar */}
      <g opacity="0.4">
        <rect x="3" y="8" width="2" height="34" rx="0.5" fill="url(#lw-grad)">
          <animate attributeName="opacity" values="0.4;0.6;0.4" dur="2.5s" repeatCount="indefinite" />
        </rect>
        <rect x="3" y="6" width="20" height="1.5" rx="0.5" fill="url(#lw-grad)" />
        <rect x="3" y="42" width="20" height="1.5" rx="0.5" fill="url(#lw-grad)" />
      </g>

      {/* Data tracker dots */}
      <g opacity="0.25">
        {[14, 18, 22, 26].map((x, i) => (
          <circle key={i} cx={x} cy="48" r="1" fill="var(--accent-primary, #00d4aa)">
            <animate attributeName="opacity" values="0.25;0.5;0.25" dur={`${2 + i * 0.3}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>

      {/* Glitch fracture scan — horizontal slice that corrupts */}
      <rect x="0" y="0" width="164" height="2" fill="var(--accent-secondary, #00a8cc)" opacity="0">
        <animate attributeName="y" values="-2;22;24;50" dur="9s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;0.3;0.15;0;0;0;0" dur="9s" repeatCount="indefinite" />
      </rect>

      {/* Signal noise dots — sporadic */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;0;0.2;0;0;0;0;0" dur="11s" repeatCount="indefinite" />
        <circle cx="45" cy="18" r="0.8" fill="var(--accent-secondary, #00a8cc)" />
        <circle cx="90" cy="16" r="0.6" fill="var(--accent-primary, #00d4aa)" />
        <circle cx="130" cy="19" r="0.7" fill="var(--accent-secondary, #00a8cc)" />
        <circle cx="72" cy="20" r="0.5" fill="var(--accent-primary, #00d4aa)" />
        <circle cx="110" cy="17" r="0.9" fill="var(--accent-secondary, #00a8cc)" />
      </g>

      {/* Desync bar — horizontal displacement */}
      <rect x="50" y="0" width="60" height="1" fill="var(--accent-primary, #00d4aa)" opacity="0">
        <animate attributeName="opacity" values="0;0;0;0;0.15;0;0;0;0;0;0" dur="15s" repeatCount="indefinite" />
        <animate attributeName="y" values="0;12;22;20;0" dur="15s" repeatCount="indefinite" />
      </rect>

      {/* Status tick marks */}
      <g opacity="0.12">
        {[35, 55, 75, 95, 115, 135].map((x, i) => (
          <line key={i} x1={x} y1="45" x2={x} y2="47" stroke="var(--accent-secondary, #00a8cc)" strokeWidth="0.4">
            <animate attributeName="opacity" values="0.12;0.25;0.12" dur={`${3 + i * 0.5}s`} repeatCount="indefinite" />
          </line>
        ))}
      </g>
    </svg>
  );
}
