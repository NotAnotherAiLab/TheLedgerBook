export default function LedgerWordmark() {
  return (
    <svg
      width="160" height="44" viewBox="0 0 160 44" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="TheLedgerBook"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="lwb-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent-primary, #00d4aa)" />
          <stop offset="50%" stopColor="var(--accent-secondary, #00a8cc)" />
          <stop offset="100%" stopColor="var(--accent-primary, #00d4aa)" />
        </linearGradient>
        <linearGradient id="lwb-scan" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent-primary, #00d4aa)" stopOpacity="0" />
          <stop offset="50%" stopColor="var(--accent-primary, #00d4aa)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="var(--accent-primary, #00d4aa)" stopOpacity="0" />
        </linearGradient>
        <filter id="lwb-glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Scaffolding brackets */}
      <g opacity="0.15">
        <rect x="2" y="6" width="2" height="32" rx="1" fill="url(#lwb-grad)" />
        <rect x="2" y="4" width="18" height="1.5" rx="1" fill="url(#lwb-grad)" />
        <rect x="2" y="38" width="18" height="1.5" rx="1" fill="url(#lwb-grad)" />
      </g>

      {/* Data bars — animated */}
      <g>
        <rect x="13" y="14" width="3" height="12" rx="0.5" fill="url(#lwb-grad)" opacity="0.5">
          <animate attributeName="height" values="12;8;14;12" dur="5s" repeatCount="indefinite" />
          <animate attributeName="y" values="14;18;12;14" dur="5s" repeatCount="indefinite" />
        </rect>
        <rect x="18" y="10" width="3" height="16" rx="0.5" fill="url(#lwb-grad)" opacity="0.65">
          <animate attributeName="height" values="16;20;14;16" dur="4.2s" repeatCount="indefinite" />
          <animate attributeName="y" values="10;6;12;10" dur="4.2s" repeatCount="indefinite" />
        </rect>
        <rect x="23" y="7" width="3" height="19" rx="0.5" fill="url(#lwb-grad)" opacity="0.8" />
        <rect x="28" y="12" width="2" height="14" rx="0.5" fill="url(#lwb-grad)" opacity="0.4">
          <animate attributeName="opacity" values="0.4;0.6;0.4" dur="3s" repeatCount="indefinite" />
        </rect>
      </g>

      {/* Ghost outline layer */}
      <text x="34" y="20" fontFamily="var(--font-display, monospace)" fontSize="12" fontWeight="700"
        letterSpacing="0.18em" fill="none" stroke="url(#lwb-grad)" strokeWidth="0.4" opacity="0.12">
        THE LEDGER
        <animate attributeName="opacity" values="0.12;0.18;0.08;0.12" dur="7s" repeatCount="indefinite" />
      </text>

      {/* Glitch offset layer */}
      <text x="34" y="20" fontFamily="var(--font-display, monospace)" fontSize="12" fontWeight="700"
        letterSpacing="0.18em" fill="var(--accent-secondary, #00a8cc)" opacity="0.06">
        THE LEDGER
        <animate attributeName="opacity" values="0.06;0.1;0.03;0.06" dur="4.5s" repeatCount="indefinite" />
      </text>

      {/* Main text */}
      <text x="34" y="20" fontFamily="var(--font-display, monospace)" fontSize="12" fontWeight="700"
        letterSpacing="0.18em" fill="url(#lwb-grad)" filter="url(#lwb-glow)">
        THE LEDGER
      </text>

      {/* BOOK subtext */}
      <text x="34" y="36" fontFamily="var(--font-display, monospace)" fontSize="9" fontWeight="600"
        letterSpacing="0.25em" fill="var(--accent-primary, #00d4aa)" opacity="0.65">
        BOOK
        <animate attributeName="opacity" values="0.65;0.8;0.65" dur="3s" repeatCount="indefinite" />
      </text>

      {/* Scan pass */}
      <rect x="0" y="0" width="160" height="3" fill="url(#lwb-scan)" opacity="0">
        <animate attributeName="y" values="-4;44" dur="6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0.3;0" dur="6s" repeatCount="indefinite" />
      </rect>

      {/* Registration marks */}
      <g opacity="0.2">
        <circle cx="4" cy="40" r="1.5" fill="url(#lwb-grad)">
          <animate attributeName="opacity" values="0.2;0.5;0.2" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="156" cy="4" r="1.5" fill="url(#lwb-grad)">
          <animate attributeName="opacity" values="0.2;0.5;0.2" dur="2.5s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>
  );
}
