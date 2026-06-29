# UI_DESIGN_SYSTEM.md — TheLedgerBook

> Version: 1.0.0 | Owner: TheLedgerBook Team | Last Updated: 2026-06-29

## Design Philosophy

**Holographic Glass HUD — A Tactical Trading Terminal**

Aesthetic inspiration: Jayse Hansen interface design. Think JARVIS, Deus Ex, Mass Effect, Halo VISR. This is not a SaaS dashboard — it's a mission-critical trading terminal rendered as projected glass instruments on a dark atmospheric field.

Core design imperatives:
1. **Glass holographic layering** — Panels feel like projected transparent composites, not flat cards
2. **Precision over decoration** — Every line, bracket, and glow serves a purpose
3. **Instrument-panel composition** — Modular panels with framing, edge indicators, scanning highlights
4. **High information legibility** — No visual effect compromises fast-read usability
5. **Motion as system feedback** — Animations signal system state, not marketing decoration
6. **Futuristic but premium** — Not gamer RGB, not cheap neon, not generic Web3 dashboard

**No light mode. Dark only.** This is a trading terminal.

---

## Color Palette

### CSS Custom Properties

```css
:root {
  /* ── Backgrounds ── */
  --bg-void: #050810;              /* Deepest background, app shell */
  --bg-base: #080c14;              /* Page background */
  --bg-surface: #0d1220;           /* Panel resting surface */
  --bg-panel: #111827;             /* Panel background */
  --bg-panel-raised: #161e30;      /* Hovered/active panel */
  --bg-glass: rgba(13, 18, 32, 0.7); /* Glass overlay */

  /* ── Primary Accent: HUD Cyan ── */
  --accent-primary: #00e5cc;
  --accent-primary-glow: rgba(0, 229, 204, 0.15);
  --accent-primary-dim: rgba(0, 229, 204, 0.4);

  /* ── Secondary Accent: Blueprint Blue ── */
  --accent-secondary: #00b4ff;
  --accent-secondary-glow: rgba(0, 180, 255, 0.12);

  /* ── AI Accent: Electric Violet ── */
  --accent-ai: #8b5cf6;
  --accent-ai-glow: rgba(139, 92, 246, 0.15);

  /* ── PnL Colors ── */
  --color-profit: #00ff88;
  --color-profit-dim: rgba(0, 255, 136, 0.3);
  --color-loss: #ff3b5c;
  --color-loss-dim: rgba(255, 59, 92, 0.3);

  /* ── Text Hierarchy ── */
  --text-primary: #e2e8f0;         /* Body text, headings */
  --text-secondary: #94a3b8;       /* Labels, secondary info */
  --text-dim: #475569;             /* Muted/decorative text (14px+ only) */
  --text-accent: #00e5cc;          /* Accent-colored text */

  /* ── Borders ── */
  --border-panel: rgba(0, 229, 204, 0.08);    /* Default panel border */
  --border-bright: rgba(0, 229, 204, 0.25);   /* Hovered/active border */

  /* ── Glow intensity (controlled by Settings slider) ── */
  --glow-multiplier: 1;

  /* ── Typography ── */
  --font-display: 'Orbitron', monospace;
  --font-data: 'JetBrains Mono', 'Fira Code', monospace;
  --font-ui: 'Inter', 'DM Sans', sans-serif;

  /* ── Spacing Scale (4px base) ── */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* ── Border Radius ── */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;

  /* ── Shadows ── */
  --shadow-panel: 0 4px 24px rgba(0, 0, 0, 0.4);
  --shadow-raised: 0 8px 32px rgba(0, 0, 0, 0.6);

  /* ── Transitions ── */
  --transition-fast: 120ms ease-out;
  --transition-normal: 200ms ease-out;
  --transition-slow: 400ms ease-out;
}
```

### Glow Intensity System

All glow effects are scaled by `--glow-multiplier` (0.0-1.0):

```css
/* Example: panel glow */
.hud-panel {
  box-shadow:
    0 0 calc(1px * var(--glow-multiplier)) rgba(0, 229, 204, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

/* At multiplier 0: no glow (flat, performance-optimized)
   At multiplier 0.5: default
   At multiplier 1.0: maximum glow (cinematic, GPU-intensive)
*/
```

### PnL Color Application Rules

- **Profit:** Always `--color-profit` (#00ff88) — green, but a cool spectral green, not lawn green
- **Loss:** Always `--color-loss` (#ff3b5c) — red, but a cool crimson, not fire-engine red
- **Zero/Breakeven:** `--text-secondary` (#94a3b8)
- **Background tints:** Use `--color-profit-dim` and `--color-loss-dim` at 8-12% opacity
- **Never use green for "buy" or red for "sell"** — PnL colors are for PnL only. Buy/Sell is not inherently good/bad.

---

## Typography

### Font Stack

| Role | Font | Usage |
|---|---|---|
| Display / KPI numbers | Orbitron | Nav logo, KPI counters, section headers |
| Data / Tables / Prices | JetBrains Mono | All numbers, tables, code, monospace data |
| UI Labels / Body | Inter | Navigation, labels, body text, buttons |

### Self-Hosted Fonts

Fonts are self-hosted in `public/fonts/` to avoid external requests:

```css
/* Load in global.css */
@font-face {
  font-family: 'Orbitron';
  src: url('/fonts/Orbitron-Variable.woff2') format('woff2');
  font-weight: 400 900;
  font-display: swap;
}

@font-face {
  font-family: 'JetBrains Mono';
  src: url('/fonts/JetBrainsMono-Variable.woff2') format('woff2');
  font-weight: 400 700;
  font-display: swap;
}

@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter-Variable.woff2') format('woff2');
  font-weight: 400 700;
  font-display: swap;
}
```

### Typography Scale

```css
:root {
  --text-xs: 0.65rem;     /* 10.4px — timestamps, small badges */
  --text-sm: 0.75rem;     /* 12px — secondary labels */
  --text-base: 0.875rem;  /* 14px — body, table cells */
  --text-lg: 1rem;        /* 16px — emphasized body */
  --text-xl: 1.25rem;     /* 20px — panel titles */
  --text-2xl: 1.5rem;     /* 24px — section headers */
  --text-3xl: 2rem;       /* 32px — KPI values */
  --text-4xl: 2.5rem;     /* 40px — hero KPI */
}
```

### Typography Rules

- **Tabular numbers:** All data tables and price displays use `font-variant-numeric: tabular-nums`
- **Monospace alignment:** JetBrains Mono for any column of numbers
- **Label readability:** `--text-xs` uses `--text-secondary` (#8a93a8), NOT `--text-dim` (#4e5568) — dim text at small sizes fails WCAG AA contrast
- **No all-caps body text.** All-caps reserved for badges and small labels (tracking: 0.06em)
- **No italic for data.** Italic only for UI hints and placeholder text

---

## HUD Panel Specification

Every panel/card in TheLedgerBook implements this spec:

### Base Panel CSS

```css
.hud-panel {
  /* Glass background */
  background: var(--bg-panel);
  border: 1px solid var(--border-panel);
  border-radius: var(--radius-lg);

  /* Depth */
  box-shadow: var(--shadow-panel);

  /* Content spacing */
  padding: var(--space-5);

  /* Transition on interaction */
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-normal),
    background var(--transition-fast);
}

.hud-panel:hover {
  border-color: var(--border-bright);
  box-shadow:
    var(--shadow-panel),
    0 0 calc(16px * var(--glow-multiplier)) var(--accent-primary-glow);
}
```

### Corner Bracket Decorators

Applied via `::before` and `::after` pseudo-elements on the panel:

```css
.hud-panel-brackets {
  position: relative;
}

/* Top-left corner bracket */
.hud-panel-brackets::before {
  content: '';
  position: absolute;
  top: -1px;
  left: -1px;
  width: 12px;
  height: 12px;
  border-width: 1px 0 0 1px;
  border-color: var(--accent-primary-dim);
  border-style: solid;
  border-radius: var(--radius-lg) 0 0 0;
  opacity: calc(0.6 * var(--glow-multiplier));
  pointer-events: none;
}

/* Bottom-right corner bracket */
.hud-panel-brackets::after {
  content: '';
  position: absolute;
  bottom: -1px;
  right: -1px;
  width: 12px;
  height: 12px;
  border-width: 0 1px 1px 0;
  border-color: var(--accent-primary-dim);
  border-style: solid;
  border-radius: 0 0 var(--radius-lg) 0;
  opacity: calc(0.6 * var(--glow-multiplier));
  pointer-events: none;
}
```

**Rule:** `.hud-panel-brackets` is applied to the PRIMARY instrument panel only — the dashboard KPI strip. Do NOT apply to every sub-panel (creates visual noise).

### Scanline Grid Overlay

Subtle scanline texture applied to the app background (NOT individual panels):

```css
.app-background::after {
  content: '';
  position: fixed;
  inset: 0;
  background-image:
    repeating-linear-gradient(
      0deg,
      transparent,
      transparent 2px,
      rgba(0, 229, 204, 0.015) 2px,
      rgba(0, 229, 204, 0.015) 3px
    );
  pointer-events: none;
  z-index: 9999;
  opacity: calc(var(--glow-multiplier) * 0.5);
}
```

**Rule:** Scanline is a background-level effect only. Do NOT animate it. Do NOT put it on individual panels. The cinematic-hud-design-system skill documents that animated scanlines were explicitly rejected as "cheap-looking."

### Panel Variants

#### Data Panel (NO backdrop-filter blur)
```css
.hud-panel-data {
  /* Same as .hud-panel but explicitly NO backdrop-filter */
  background: var(--bg-panel);
  border: 1px solid var(--border-panel);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-panel);
}

/* No :hover border change on data panels — causes jank
   as user's mouse crosses ladder rows, tape entries, etc. */
```

**Rule:** Data panels (charts, tables, ladders) must NOT use `backdrop-filter: blur()`. It forces GPU layer compositing on every child and causes repaint jank during high-frequency data updates.

#### Static Panel (can use backdrop-filter)
```css
.hud-panel-glass {
  /* Same as .hud-panel PLUS */
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
```

**Rule:** Only static/control panels (Settings, navigation chrome, AI chat) may use backdrop-filter blur.

---

## Sidebar

### Dimensions
- Expanded: 220px wide
- Collapsed: 64px wide
- Transition: 200ms ease-out

### Structure

```
┌──────────────┐
│  [TLB Logo]  │  ← SVG circuit-board monogram
│              │
│  ⬡ Dashboard │  ← Active: accent left border + glow
│  ⬡ Analytics │  ← Inactive: dim text
│  ⬡ Assets    │
│  ⬡ Journal   │
│  ⬡ AI Coach  │
│  ⬡ Calendar  │
│  ⬡ Settings  │
│              │
│              │
│              │
│  ─────────── │
│  ⬤ Connected │  ← Ollama indicator
└──────────────┘
```

### Logo

"TLB" monogram rendered as SVG:
- Circuit-board track lines forming the letters
- Cyan accent color (`--accent-primary`)
- Subtle glow behind the mark
- 32×32px in collapsed mode, 48×48px + "TheLedgerBook" text in expanded mode

### Ollama Indicator

Bottom of sidebar, always visible:
- Green pulsing dot: Connected (`--color-profit`)
- Red static dot: Disconnected (`--color-loss`)
- Tooltip on hover: "Ollama: Connected (llama3)" or "Ollama: Offline"

---

## Topbar

```
┌──────────────────────────────────────────────────────────────┐
│  ☰ [Page Title]                    [Date Range] [⚙ Settings] │
└──────────────────────────────────────────────────────────────┘
```

- Left: Hamburger toggle for sidebar + breadcrumb/page title
- Right: Active date range display + Settings gear icon
- Height: 48px
- Border-bottom: subtle gradient line (transparent → accent → transparent)

---

## Animations

### Page Transitions

```css
.page-enter {
  opacity: 0;
  transform: translateY(8px);
}
.page-enter-active {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 200ms ease-out, transform 200ms ease-out;
}
.page-exit {
  opacity: 1;
}
.page-exit-active {
  opacity: 0;
  transition: opacity 150ms ease-out;
}
```

### KPI Counter Animation

```css
@keyframes kpi-count-up {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}

.kpi-value {
  animation: kpi-count-up 800ms ease-out;
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-variant-numeric: tabular-nums;
}
```

### Panel Entrance

Staggered fade-in with 50ms delays between panels in a grid:

```css
@keyframes panel-enter {
  from { opacity: 0; transform: translateY(12px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* delay = panel-index * 50ms */
.panel-enter:nth-child(1) { animation-delay: 0ms; }
.panel-enter:nth-child(2) { animation-delay: 50ms; }
.panel-enter:nth-child(3) { animation-delay: 100ms; }
/* ... etc */
```

### Loading Skeletons

Dark shimmer effect — NEVER a white flash:

```css
@keyframes shimmer-dark {
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-surface) 0%,
    var(--bg-panel-raised) 50%,
    var(--bg-surface) 100%
  );
  background-size: 200% 100%;
  animation: shimmer-dark 1.5s ease-in-out infinite;
  border-radius: var(--radius-sm);
}
```

### Hover/Active States

```css
/* Button hover: subtle glow intensify */
.hud-button:hover {
  border-color: var(--border-bright);
  box-shadow: 0 0 8px var(--accent-primary-glow);
}

/* Row hover in tables */
.hud-table-row:hover {
  background: var(--bg-panel-raised);
}

/* Link hover */
.hud-link:hover {
  color: var(--accent-primary);
  text-shadow: 0 0 8px var(--accent-primary-glow);
}
```

---

## Component Style Reference

### KPI Card

```
┌─────────────────────┐
│  ┌─── Net PnL       │  ← Secondary label, --text-secondary
│  └───               │
│                     │
│   $12,847.32        │  ← Display font, --color-profit/--color-loss
│                     │
│   ▲ 23.4% this week │  ← Small trend indicator
└─────────────────────┘
```

### Badge / Chip

```css
.badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  font-size: var(--text-xs);
  font-family: var(--font-ui);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border: 1px solid currentColor;
  border-radius: var(--radius-sm);
}

.badge-long  { color: var(--color-profit); }
.badge-short { color: var(--color-loss); }
.badge-asset { color: var(--accent-secondary); }
```

### Button Variants

```css
/* Primary button */
.btn-primary {
  background: var(--accent-primary-dim);
  border: 1px solid var(--accent-primary);
  color: var(--accent-primary);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-sm);
  font-family: var(--font-ui);
  font-size: var(--text-sm);
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-primary:hover {
  background: var(--accent-primary);
  color: var(--bg-base);
  box-shadow: 0 0 16px var(--accent-primary-glow);
}

/* Ghost button */
.btn-ghost {
  background: transparent;
  border: 1px solid transparent;
  color: var(--text-secondary);
}

.btn-ghost:hover {
  border-color: var(--border-panel);
  color: var(--text-primary);
}

/* Danger button */
.btn-danger {
  background: var(--color-loss-dim);
  border: 1px solid var(--color-loss);
  color: var(--color-loss);
}

.btn-danger:hover {
  background: var(--color-loss);
  color: var(--bg-base);
}
```

### Input Field

```css
.input-field {
  background: var(--bg-surface);
  border: 1px solid var(--border-panel);
  border-radius: var(--radius-sm);
  padding: var(--space-2) var(--space-3);
  color: var(--text-primary);
  font-family: var(--font-data);
  font-size: var(--text-base);
  transition: border-color var(--transition-fast);
}

.input-field:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 8px var(--accent-primary-glow);
}

.input-field::placeholder {
  color: var(--text-dim);
}
```

### Glass Divider

```css
.glass-divider {
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    var(--border-bright),
    transparent
  );
  margin: var(--space-4) 0;
  opacity: 0.5;
}
```

### Toast Notification

```css
.toast {
  position: fixed;
  top: var(--space-4);
  right: var(--space-4);
  background: var(--bg-panel-raised);
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.6);
  z-index: 10000;
  animation: panel-enter 200ms ease-out;
  font-family: var(--font-ui);
  font-size: var(--text-sm);
}

.toast-success { border-color: var(--color-profit); }
.toast-error   { border-color: var(--color-loss); }
.toast-warning { border-color: #f0a030; }
```

---

## Layout Grid

### Main Shell

```
┌──────┬──────────────────────────────────────────────┐
│      │ Topbar (48px)                                │
│      ├──────────────────────────────────────────────┤
│ Side │                                              │
│ bar  │ Main Content Area                            │
│(220) │ (scrollable)                                 │
│      │   ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│      │   │ Panel 1 │ │ Panel 2 │ │ Panel 3 │       │
│      │   └─────────┘ └─────────┘ └─────────┘       │
│      │   ┌──────────────────────────────┐           │
│      │   │ Full-width Panel             │           │
│      │   └──────────────────────────────┘           │
└──────┴──────────────────────────────────────────────┘
```

### CSS Grid Implementation

```css
.app-shell {
  display: grid;
  grid-template-areas:
    "sidebar topbar"
    "sidebar main";
  grid-template-columns: var(--sidebar-width) 1fr;
  grid-template-rows: 48px 1fr;
  height: 100vh;
  overflow: hidden;
}

.app-sidebar { grid-area: sidebar; }
.app-topbar  { grid-area: topbar; }
.app-main    {
  grid-area: main;
  overflow-y: auto;
  padding: var(--space-5);
}
```

### Dashboard Grid

```css
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
}

/* Full-width panels span 3 columns */
.dashboard-grid .full-width {
  grid-column: 1 / -1;
}
```

---

## Responsive Behavior

TheLedgerBook is desktop-first but should be usable on tablets:

| Breakpoint | Width | Behavior |
|---|---|---|
| Desktop | ≥1280px | Full layout: sidebar expanded, 3-column grid |
| Laptop | 1024-1279px | Sidebar collapsed by default, 2-column grid |
| Tablet | 768-1023px | Sidebar hidden (hamburger overlay), single column |
| Mobile | &lt;768px | "Desktop only" message with download link |

**Mobile policy:** TheLedgerBook is not designed for phones. Show a friendly message directing users to a desktop browser. Full mobile support is deferred to post-Phase 5.

---

## Accessibility Notes

- **Color is not the only indicator.** PnL values include +/- signs and text labels alongside color.
- **Keyboard navigation:** All interactive elements are focusable. Tab order follows visual layout.
- **Focus indicators:** Custom focus ring using `--accent-primary` instead of browser default.
- **Screen readers:** ARIA labels on charts (via Recharts `accessibilityLayer`), table headers properly scoped.
- **Contrast minimum:** `--text-secondary` on `--bg-panel` passes WCAG AA for normal text. `--text-dim` is decorative only (14px+).
