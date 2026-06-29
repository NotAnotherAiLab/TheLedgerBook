export default function LedgerWordmark() {
  return (
    <svg
      width="166" height="52" viewBox="0 0 166 52" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="TheLedgerBook"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="wl-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent-primary, #00d4aa)" />
          <stop offset="55%" stopColor="var(--accent-secondary, #00a8cc)" />
          <stop offset="100%" stopColor="var(--accent-primary, #00d4aa)" />
        </linearGradient>
        <linearGradient id="wl-scanband" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-primary, #00d4aa)" stopOpacity="0" />
          <stop offset="45%" stopColor="var(--accent-primary, #00d4aa)" stopOpacity="0.25" />
          <stop offset="55%" stopColor="var(--accent-secondary, #00a8cc)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--accent-primary, #00d4aa)" stopOpacity="0" />
        </linearGradient>
        <filter id="wl-glow">
          <feGaussianBlur stdDeviation="1.3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Blueprint scaffold — now more present */}
      <g opacity="0.08">
        <rect x="1" y="2" width="164" height="48" fill="none" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.3" strokeDasharray="2 5" rx="1" />
        <line x1="1" y1="14" x2="164" y2="14" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.25" />
        <line x1="1" y1="30" x2="164" y2="30" stroke="var(--accent-secondary, #00a8cc)" strokeWidth="0.2" />
        <line x1="1" y1="42" x2="164" y2="42" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.18" />
        {/* Registration corners — pulsing now */}
        <path d="M3 4v8h8" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.6" fill="none">
          <animate attributeName="opacity" values="0.15;0.4;0.15" dur="3s" repeatCount="indefinite" />
        </path>
        <path d="M163 4v8h-8" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.6" fill="none">
          <animate attributeName="opacity" values="0.15;0.4;0.15" dur="3.2s" repeatCount="indefinite" />
        </path>
        <path d="M3 48v-8h8" stroke="var(--accent-secondary, #00a8cc)" strokeWidth="0.5" fill="none">
          <animate attributeName="opacity" values="0.12;0.35;0.12" dur="2.8s" repeatCount="indefinite" />
        </path>
        <path d="M163 48v-8h-8" stroke="var(--accent-secondary, #00a8cc)" strokeWidth="0.5" fill="none">
          <animate attributeName="opacity" values="0.12;0.35;0.12" dur="3.5s" repeatCount="indefinite" />
        </path>
      </g>

      {/* PRIMARY GHOST LAYER — heavily phase-shifted, always visible */}
      <text x="26" y="23" fontFamily="var(--font-display, monospace)" fontSize="13" fontWeight="700"
        letterSpacing="0.24em" fill="none" stroke="var(--accent-secondary, #00a8cc)" strokeWidth="0.5" opacity="0.07">
        THE LEDGER BOOK
        <animate attributeName="x" values="26;29;25;30;26" dur="7s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.07;0.12;0.05;0.1;0.07" dur="7s" repeatCount="indefinite" />
      </text>

      {/* SPLIT-CHANNEL RED — louder, more frequent glitch */}
      <text x="26" y="23" fontFamily="var(--font-display, monospace)" fontSize="13" fontWeight="700"
        letterSpacing="0.24em" fill="none" stroke="var(--color-loss, #ff4466)" strokeWidth="0.35" opacity="0">
        THE LEDGER BOOK
        <animate attributeName="opacity" values="0;0.03;0;0.08;0.04;0;0;0" dur="9s" repeatCount="indefinite" />
        <animate attributeName="x" values="26;31;26" dur="9s" repeatCount="indefinite" />
      </text>

      {/* Main text — segmented with richer differentiation */}
      <text x="26" y="23" fontFamily="var(--font-display, monospace)" fontSize="13" fontWeight="700"
        letterSpacing="0.24em" fill="url(#wl-grad)" filter="url(#wl-glow)">
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.55">THE</tspan>
        <tspan fill="var(--accent-primary, #00d4aa)"> </tspan>
        <tspan fill="var(--accent-primary, #00d4aa)">LEDGER</tspan>
        <tspan fill="var(--accent-secondary, #00a8cc)"> </tspan>
        <tspan fill="var(--accent-primary, #00d4aa)" opacity="0.55">BOOK</tspan>
      </text>

      {/* BOOK module bracket — now pulsing */}
      <g>
        <rect x="99" y="34" width="41" height="11" fill="none" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.35" rx="0.5" opacity="0.15">
          <animate attributeName="opacity" values="0.15;0.3;0.15" dur="4s" repeatCount="indefinite" />
        </rect>
        <line x1="99" y1="38.5" x2="102" y2="38.5" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.3" opacity="0.25" />
        <line x1="137" y1="38.5" x2="140" y2="38.5" stroke="var(--accent-primary, #00d4aa)" strokeWidth="0.3" opacity="0.25" />
        <text x="101" y="42" fontFamily="var(--font-data, monospace)" fontSize="7.5" fontWeight="600"
          letterSpacing="0.5em" fill="var(--accent-secondary, #00a8cc)" opacity="0.4">
          BOOK
          <animate attributeName="opacity" values="0.4;0.6;0.4" dur="2.5s" repeatCount="indefinite" />
        </text>
      </g>

      {/* Leading scaffold bar — stronger pulse */}
      <g>
        <rect x="2" y="8" width="2.5" height="36" rx="0.5" fill="url(#wl-grad)" opacity="0.35">
          <animate attributeName="opacity" values="0.35;0.55;0.35" dur="2s" repeatCount="indefinite" />
        </rect>
        <rect x="2" y="6" width="22" height="1.5" rx="0.5" fill="url(#wl-grad)" opacity="0.4" />
        <rect x="2" y="44" width="22" height="1.5" rx="0.5" fill="url(#wl-grad)" opacity="0.35" />
      </g>

      {/* SCAN BAND — faster, more obvious */}
      <rect x="0" y="0" width="166" height="3" fill="url(#wl-scanband)" opacity="0">
        <animate attributeName="y" values="-4;54" dur="4.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0.5;0" dur="4.5s" repeatCount="indefinite" />
      </rect>

      {/* GLITCH FRACTURE — wider, more disruptive */}
      <rect x="0" y="0" width="166" height="2.5" fill="var(--accent-secondary, #00a8cc)" opacity="0">
        <animate attributeName="y" values="-3;18;20;22;52" dur="7s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;0.35;0.2;0;0;0" dur="7s" repeatCount="indefinite" />
      </rect>

      {/* DESYNC BAR — now shifts LEDGER specifically */}
      <rect x="55" y="0" width="55" height="1.5" fill="var(--accent-primary, #00d4aa)" opacity="0">
        <animate attributeName="opacity" values="0;0;0;0;0.2;0;0;0;0;0" dur="10s" repeatCount="indefinite" />
        <animate attributeName="y" values="0;14;22;18;0" dur="10s" repeatCount="indefinite" />
      </rect>

      {/* SIGNAL NOISE — more dots, more frequent */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;0;0.25;0;0;0;0;0" dur="7s" repeatCount="indefinite" />
        <circle cx="40" cy="18" r="0.8" fill="var(--accent-secondary, #00a8cc)" />
        <circle cx="75" cy="20" r="0.6" fill="var(--accent-primary, #00d4aa)" />
        <circle cx="105" cy="16" r="0.9" fill="var(--accent-secondary, #00a8cc)" />
        <circle cx="130" cy="22" r="0.5" fill="var(--accent-primary, #00d4aa)" />
        <circle cx="60" cy="21" r="0.7" fill="var(--accent-secondary, #00a8cc)" />
        <circle cx="145" cy="18" r="0.6" fill="var(--accent-primary, #00d4aa)" />
      </g>

      {/* Data tracker bar — bottom */}
      <g opacity="0.2">
        {[16, 20, 24, 28, 32, 36, 40, 44, 48, 52].map((x, i) => (
          <line key={i} x1={x} y1="50" x2={x} y2="49" stroke="var(--accent-primary, #00d4aa)" strokeWidth="1.2">
            <animate attributeName="opacity" values="0.2;0.5;0.2" dur={`${1.8 + i * 0.2}s`} repeatCount="indefinite" />
          </line>
        ))}
      </g>
    </svg>
  );
}
