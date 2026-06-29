export default function LedgerWordmark() {
  return (
    <svg
      width="160" height="40" viewBox="0 0 160 40" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="TheLedgerBook"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="lwb-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent-primary, #00d4aa)" />
          <stop offset="100%" stopColor="var(--accent-secondary, #00a8cc)" />
        </linearGradient>
        <filter id="lwb-glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Left bracket graphic */}
      <g opacity="0.6">
        <rect x="2" y="6" width="2" height="28" rx="1" fill="url(#lwb-grad)" opacity="0.3" />
        <rect x="2" y="4" width="14" height="2" rx="1" fill="url(#lwb-grad)" />
        <rect x="2" y="34" width="14" height="2" rx="1" fill="url(#lwb-grad)" />
      </g>

      {/* Data bars */}
      <g>
        <rect x="14" y="14" width="3" height="12" rx="0.5" fill="url(#lwb-grad)" opacity="0.7">
          <animate attributeName="height" values="12;8;12" dur="4s" repeatCount="indefinite" />
          <animate attributeName="y" values="14;18;14" dur="4s" repeatCount="indefinite" />
        </rect>
        <rect x="19" y="10" width="3" height="16" rx="0.5" fill="url(#lwb-grad)" opacity="0.8">
          <animate attributeName="height" values="16;20;16" dur="3.5s" repeatCount="indefinite" />
          <animate attributeName="y" values="10;6;10" dur="3.5s" repeatCount="indefinite" />
        </rect>
        <rect x="24" y="8" width="3" height="18" rx="0.5" fill="url(#lwb-grad)" opacity="0.9" />
      </g>

      {/* THE LEDGER text */}
      <text
        x="32" y="18"
        fontFamily="var(--font-display, monospace)"
        fontSize="11"
        fontWeight="700"
        letterSpacing="0.15em"
        fill="url(#lwb-grad)"
        filter="url(#lwb-glow)"
      >
        THE LEDGER
      </text>

      {/* BOOK */}
      <text
        x="32" y="32"
        fontFamily="var(--font-display, monospace)"
        fontSize="9"
        fontWeight="500"
        letterSpacing="0.2em"
        fill="var(--accent-primary, #00d4aa)"
        opacity="0.7"
      >
        BOOK
      </text>

      {/* Right scan line */}
      <line x1="155" y1="6" x2="155" y2="34" stroke="url(#lwb-grad)" strokeWidth="0.5" opacity="0.3">
        <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" />
      </line>

      {/* Subtle glitch offset layer */}
      <text
        x="32" y="18"
        fontFamily="var(--font-display, monospace)"
        fontSize="11"
        fontWeight="700"
        letterSpacing="0.15em"
        fill="var(--accent-secondary, #00a8cc)"
        opacity="0.08"
        style={{ transform: 'translateX(1px) translateY(-1px)' }}
      >
        THE LEDGER
        <animate attributeName="opacity" values="0.08;0.12;0.05;0.08" dur="6s" repeatCount="indefinite" />
      </text>
    </svg>
  );
}
