# 🧠 HERMES SEED PROMPT — TheLedgerBook v1.0
**Project:** TheLedgerBook  
**Repo:** https://github.com/NotAnotherAiLab/TheLedgerBook.git  
**Path:** /home/ceo/projects/TheLedgerBook  
**Stack:** React + Vite + TypeScript  
**Mission:** A local, Hyperliquid-focused trade journal & analytics dashboard — the spiritual successor to TradesViz, purpose-built for on-chain perpetuals trading.

---

## 🎯 PHASE 0 — READ THIS FIRST (DO NOT SKIP)

Before writing a single line of code, you must produce the following documentation files in `/docs/`. These are your architectural contracts. Every subsequent build decision must trace back to them.

**Produce these files in this order:**

1. `docs/VISION.md`
2. `docs/ARCHITECTURE.md`
3. `docs/DATA_MODEL.md`
4. `docs/FEATURES.md`
5. `docs/UI_DESIGN_SYSTEM.md`
6. `docs/AI_ENGINE.md`
7. `docs/ROADMAP.md`

Only after all 7 files are written and internally consistent should you begin Phase 1 (scaffolding).

---

## 📄 PHASE 0 — DOCS SPEC

### `docs/VISION.md`

Write a clear product vision document covering:

- **What TheLedgerBook is**: A local-first, Hyperliquid-exclusive trade analytics dashboard. NOT a generic multi-broker journal. Hyperliquid only — perpetuals, spot, and vaults.
- **Who it's for**: Self-hosted traders and crypto degens who export their Hyperliquid trade history CSV and want forensic-level performance analysis with AI commentary.
- **Core philosophy**: Your data, your machine, your edge. Zero cloud, zero subscriptions, full ownership.
- **What it beats TradesViz at (in the Hyperliquid context)**:
  - Native understanding of HL funding rates, liquidation events, vault positions, cross-margin
  - Per-asset performance in a world of 150+ perp pairs (not just SPY/QQQ)
  - AI commentary trained on on-chain perpetuals trading logic, not equities
  - Real-time CSV watcher (no manual import dance)
  - Holographic glass HUD UI — not another beige SaaS dashboard
  - Zero friction: drag CSV => instant analysis

---

### `docs/ARCHITECTURE.md`

Document the full technical architecture:

**Frontend:**
- React 18 + Vite 5 + TypeScript 5
- State: Zustand (global store) + React Query (async data)
- Routing: React Router v6 (hash-based, local)
- Charts: Recharts (primary) + D3 (custom visualizations)
- Table: TanStack Table v8
- UI: Custom CSS + CSS Variables (NO Tailwind, NO MUI) — hand-crafted holographic HUD theme
- Animations: Framer Motion
- AI integration: Local LLM via Ollama HTTP API (default: llama3 or mistral) — configurable endpoint

**Data Layer:**
- CSV parsing: PapaParse
- Storage: IndexedDB via Dexie.js (persist parsed trade history client-side)
- File watching: File System Access API (drag-and-drop + directory polling)
- Computed metrics: Pure TypeScript engine — no external stats libs

**AI Layer:**
- Connects to local Ollama instance at http://localhost:11434
- Model is configurable in Settings
- Prompt templates per analysis type (trade commentary, session summary, pattern detection, risk review)
- All AI calls are optional — app works fully without Ollama running

**Project structure:**
```
TheLedgerBook/
├── src/
│   ├── components/
│   │   ├── hud/          # Holographic HUD shell (sidebar, topbar, scanlines)
│   │   ├── charts/       # All chart components
│   │   ├── tables/       # TanStack table wrappers
│   │   └── ai/           # AI chat, commentary panels
│   ├── pages/            # Route-level page components
│   ├── store/            # Zustand slices
│   ├── engine/           # Pure TS analytics engine
│   │   ├── parser.ts     # CSV => TradeRecord[]
│   │   ├── metrics.ts    # All KPI calculations
│   │   ├── aggregator.ts # Group by day/week/month/asset/side
│   │   └── risk.ts       # Drawdown, Sharpe, Kelly, R-multiple
│   ├── ai/               # Ollama integration
│   │   ├── client.ts     # HTTP client
│   │   └── prompts.ts    # Prompt templates
│   ├── db/               # Dexie.js schema & queries
│   ├── types/            # TypeScript interfaces
│   └── utils/            # Formatters, helpers
├── docs/
├── public/
└── vite.config.ts
```

---

### `docs/DATA_MODEL.md`

**Hyperliquid CSV Export Format** — map every field to internal TypeScript types:

| CSV Column | Internal Field | Type | Notes |
|---|---|---|---|
| time | timestamp | Date | ISO 8601 string, parse to Date |
| coin | asset | string | e.g. "BTC", "ETH", "SOL" |
| side | side | "buy" or "sell" | "B" or "S" in raw CSV |
| px | price | number | Execution price in USDC |
| sz | size | number | Position size in contracts |
| notional | notional | number | price x size |
| fee | fee | number | Trading fee in USDC (negative = rebate) |
| closedPnl | closedPnl | number | Realized PnL for closing trades |
| dir | direction | TradeDirection | Open Long, Close Long, Open Short, Close Short |
| hash | txHash | string | On-chain transaction hash |
| crossed | crossed | boolean | Whether trade crossed the book |
| startPosition | startPosition | number | Position before trade |

**Define these TypeScript interfaces:**

```typescript
interface TradeRecord {
  id: string
  timestamp: Date
  asset: string
  side: 'buy' | 'sell'
  price: number
  size: number
  notional: number
  fee: number
  closedPnl: number
  direction: TradeDirection
  txHash: string
  crossed: boolean
  startPosition: number
  // Derived:
  isOpening: boolean
  isClosing: boolean
  isLong: boolean
  isShort: boolean
  netPnl: number  // closedPnl - fee
}

interface TradeSession {
  sessionId: string
  asset: string
  side: 'long' | 'short'
  openTime: Date
  closeTime: Date | null
  openPrice: number       // avg entry
  closePrice: number      // avg exit
  size: number
  grossPnl: number
  totalFees: number
  netPnl: number
  duration: number        // ms
  rMultiple: number
  maxFavorableExcursion: number
  maxAdverseExcursion: number
  trades: TradeRecord[]
}

interface PortfolioMetrics {
  totalNetPnl: number
  totalGrossPnl: number
  totalFees: number
  totalSessions: number
  winRate: number
  profitFactor: number
  maxDrawdown: number
  sharpeRatio: number
  sortinoRatio: number
  kellyPercentage: number
  avgWin: number
  avgLoss: number
  longestWinStreak: number
  longestLossStreak: number
  currentStreak: number
  currentStreakType: 'win' | 'loss' | 'none'
  equityCurve: { date: string; value: number }[]
  runningDrawdown: { date: string; value: number }[]
}
```

---

### `docs/FEATURES.md`

**Complete feature specification with UX notes for each section:**

#### Dashboard (Home)
- Portfolio KPI Strip: Net PnL, Win Rate, Profit Factor, Max Drawdown, Total Sessions, Total Fees — animated number counters on mount
- Equity Curve Chart: cumulative net PnL over time, area chart, toggleable gross vs net
- Daily PnL Heatmap Calendar: GitHub contribution-style, colored by PnL intensity
- Top/Bottom 5 Assets: ranked by net PnL, horizontal bar chart
- Drawdown Chart: running drawdown over time
- Session Distribution: histogram of session PnL
- Recent Sessions Feed: last 10 closed sessions

#### Performance Analytics
- Time-of-Day Matrix: avg PnL by hour x day-of-week heatmap
- Streak Analysis: win/loss streaks timeline
- Hold Time vs PnL: scatter plot colored by asset
- Win/Loss Distribution: box plots per asset
- Profit Factor by Asset: bar chart
- Long vs Short Performance: side-by-side comparison per asset
- Fee Analysis: fee drag, rebate tracking, fee/PnL ratio

#### Asset Breakdown
- Asset Selector: multi-select chip list of all traded assets
- Per-Asset Deep Dive: all metrics for a single asset
- Asset Correlation: PnL correlation heatmap between assets

#### Trade Journal
- Sessions Table (TanStack Table v8):
  - Columns: Asset, Direction, Open Time, Close Time, Duration, Size, Entry Avg, Exit Avg, Gross PnL, Fees, Net PnL, R-Multiple
  - Row expansion: show all individual fills
  - AI Commentary column: inline Ollama analysis per session (lazy-loaded)
  - Color coding: green/red rows by PnL
  - Filters: Asset, Direction, Date Range, PnL range, Win/Loss
  - Session tagging + Markdown notes
- Raw Trades Table: all raw CSV rows, full fidelity

#### AI Coach (Ollama-Powered)
- Session Commentary: auto-generated per closed session
- Daily Summary: end-of-day report (patterns, risk violations, tomorrow's focus)
- Pattern Detector: 8 heuristic detectors (see AI_ENGINE.md) + LLM reasoning
- Risk Coach: rule violation alerts
- AI Chat: natural language Q&A over your trade data

#### Calendar View
- Monthly calendar with net PnL badge per day
- Day detail drawer: all sessions, timeline, hourly waterfall
- Weekly summary panel

#### Settings
- CSV drag-and-drop import zone
- Auto-watch folder (File System Access API)
- Ollama endpoint + model config + test button
- R value config for R-multiple calculations
- Global date range filter
- Glow intensity slider
- Reset data button

---

### `docs/UI_DESIGN_SYSTEM.md`

**Holographic Glass HUD Design System**

Aesthetic inspiration: Jayse Hansen interface design. Think JARVIS, Deus Ex, Mass Effect, Halo VISR. Not a SaaS dashboard — a tactical trading terminal.

**Color Palette (CSS Variables):**

```css
:root {
  /* Backgrounds */
  --bg-void: #050810;
  --bg-base: #080c14;
  --bg-surface: #0d1220;
  --bg-panel: #111827;
  --bg-panel-raised: #161e30;
  --bg-glass: rgba(13, 18, 32, 0.7);
  
  /* Primary accent — HUD Cyan */
  --accent-primary: #00e5cc;
  --accent-primary-glow: rgba(0, 229, 204, 0.15);
  --accent-primary-dim: rgba(0, 229, 204, 0.4);
  
  /* Secondary accent — Blueprint Blue */
  --accent-secondary: #00b4ff;
  --accent-secondary-glow: rgba(0, 180, 255, 0.12);
  
  /* AI accent — Electric Violet */
  --accent-ai: #8b5cf6;
  --accent-ai-glow: rgba(139, 92, 246, 0.15);
  
  /* PnL colors */
  --color-profit: #00ff88;
  --color-profit-dim: rgba(0, 255, 136, 0.3);
  --color-loss: #ff3b5c;
  --color-loss-dim: rgba(255, 59, 92, 0.3);
  
  /* Text */
  --text-primary: #e2e8f0;
  --text-secondary: #94a3b8;
  --text-dim: #475569;
  --text-accent: #00e5cc;
  
  /* Borders */
  --border-panel: rgba(0, 229, 204, 0.08);
  --border-bright: rgba(0, 229, 204, 0.25);
  
  /* Typography */
  --font-display: 'Orbitron', monospace;
  --font-data: 'JetBrains Mono', 'Fira Code', monospace;
  --font-ui: 'Inter', 'DM Sans', sans-serif;
}
```

**HUD Panel spec:**
Every card/panel has:
1. Dark glass background + backdrop-filter: blur(12px)
2. Thin cyan-tinted border (--border-panel)
3. CSS corner bracket decorators via ::before/::after (partial top-left and bottom-right borders)
4. Scanline overlay (repeating-linear-gradient at 0.03 opacity)
5. Subtle glow on hover (box-shadow inset)

**No light mode.** This is a trading terminal. Dark only.

**Font stack:**
- Load Orbitron (Google Fonts) for display/KPI numbers
- Load JetBrains Mono (Google Fonts) for data/tables
- Load Inter (Google Fonts) for UI labels

**Sidebar:** 220px wide, collapsible to 64px. SVG circuit-board monogram logo "TLB". Bottom: Ollama connection indicator (pulsing dot).

**Animations:**
- Page transitions: opacity + translateY(8px), 200ms ease-out
- KPI counters: count-up animation, 800ms ease-out via requestAnimationFrame
- Panel entrance: staggered fade-in, 50ms delays between panels
- Loading skeletons: dark shimmer (no white flash)

---

### `docs/AI_ENGINE.md`

**AI Integration via Ollama**

Default endpoint: http://localhost:11434/api/generate
Default model: llama3 (configurable)

**All AI is optional.** When Ollama is offline, AI panels show a soft "Connect Ollama to unlock AI commentary" state — no errors, no broken UI.

**Prompt Templates (provide these verbatim as the starting templates):**

Session Commentary Prompt:
```
You are an expert perpetuals trader and coaching analyst for Hyperliquid.
Analyze this closed trade session. Be direct, analytical, not encouraging.

Asset: {asset} | Direction: {direction} | Duration: {duration}
Entry: ${entryPrice} | Exit: ${exitPrice} | Size: {size} contracts
Net PnL: ${netPnl} USDC | Fees: ${fees} USDC | R-Multiple: {rMultiple}x
MFE: ${mfe} | MAE: ${mae} | Prior session: {priorResult} | Current streak: {streak}

In 3-4 sentences: rate the entry quality, exit timing vs MFE, and flag any pattern from context.
```

Daily Summary Prompt:
```
You are a trading coach reviewing a Hyperliquid perpetuals trader's session.
Date: {date} | Sessions: {count} | Win Rate: {winRate}% | Net PnL: ${netPnl}
Best: ${best} | Worst: ${worst} | Assets: {assets}
Longs: {longCount} ({longWR}% WR) | Shorts: {shortCount} ({shortWR}% WR) | Fees: ${fees}

Paragraph 1: Objective performance summary. Paragraph 2: One specific actionable improvement.
No fluff. No praise. Numbers only where relevant.
```

Pattern Detection Prompt:
```
You are a quantitative analyst reviewing a Hyperliquid trader's rolling 30-session data.
{statsJson}
Identify the single most impactful behavioral pattern. Cite specific numbers.
Format: PATTERN: [description] | IMPACT: [estimated monthly USDC cost/gain]
```

**8 Heuristic Pattern Detectors (client-side, no LLM required):**

1. Revenge Trade Detector: sessions opened within 5min of a loss > 1.5x avg loss
2. Overtrading Detector: days with >150% of average session count
3. Late-Day Fade Detector: win rate after 15:00 vs morning sessions
4. Size Creep Detector: increasing notional after consecutive losses
5. Early Exit Detector: MFE/PnL ratio consistently >2.0 (premature exits)
6. Winner Cutting Detector: avg win < avg loss (cutting winners, holding losers)
7. Asset Bias Detector: long/short WR divergence >20% for any single asset
8. Fee Drag Detector: fee/grossPnL ratio >15%

Each detector returns: { name, severity: 'critical'|'warning'|'info', description, affectedSessionIds[], estimatedMonthlyCost }

---

### `docs/ROADMAP.md`

**Phase 1 — Foundation**
- [ ] Vite + React + TypeScript scaffold
- [ ] HUD theme CSS (hud-theme.css)
- [ ] Shell layout (sidebar + topbar + main content)
- [ ] CSV parser (engine/parser.ts)
- [ ] Metrics engine (engine/metrics.ts, aggregator.ts, risk.ts)
- [ ] IndexedDB schema (db/schema.ts via Dexie.js)
- [ ] Zustand store
- [ ] Settings page with CSV import

**Phase 2 — Core Dashboard**
- [ ] Portfolio KPI strip
- [ ] Equity curve chart (Recharts)
- [ ] PnL calendar heatmap
- [ ] Asset breakdown page
- [ ] Sessions table (TanStack Table)
- [ ] Daily stats page

**Phase 3 — Analytics Pages**
- [ ] Time-of-day heatmap
- [ ] Hold time scatter
- [ ] Session distribution histogram
- [ ] Streak analysis
- [ ] Fee analysis
- [ ] Long/Short comparison

**Phase 4 — AI Coach**
- [ ] Ollama HTTP client (ai/client.ts)
- [ ] Session commentary (lazy, per row)
- [ ] Daily summary generation
- [ ] All 8 heuristic detectors
- [ ] AI Coach page (pattern cards)
- [ ] AI Chat interface

**Phase 5 — Polish**
- [ ] Calendar view
- [ ] Session tagging + notes
- [ ] CSV export
- [ ] Keyboard shortcuts
- [ ] Empty states + onboarding
- [ ] Performance optimization (virtual lists, memo)

---

## SCAFFOLD COMMANDS (Run after docs are written)

```bash
cd /home/ceo/projects/TheLedgerBook
npm create vite@latest . -- --template react-ts
npm install zustand @tanstack/react-query react-router-dom
npm install recharts d3-shape d3-scale d3-time-format
npm install @tanstack/react-table
npm install papaparse dexie
npm install framer-motion lucide-react
npm install -D @types/papaparse @types/d3-shape @types/d3-scale
```

---

## CONSTRAINTS (Non-Negotiable)

1. Hyperliquid ONLY. No generic broker abstractions.
2. Local first. No external API calls except Ollama (localhost).
3. Dark HUD theme only. No light mode. Ever.
4. TypeScript strict: true. No `any`.
5. All metrics computed in src/engine/. No business logic in components.
6. AI features are optional. App is 100% functional without Ollama.
7. No external UI libraries. Custom CSS only (no Tailwind, MUI, Chakra, Radix).
8. Virtual scrolling for tables with >500 rows.
9. Git commit after each phase: `feat(phase-N): description`
10. README.md stays updated with setup instructions.

---

## EXPECTED OUTPUT FROM HERMES — PHASE 0

Create these files before any source code:

```
/home/ceo/projects/TheLedgerBook/
├── docs/
│   ├── VISION.md
│   ├── ARCHITECTURE.md
│   ├── DATA_MODEL.md
│   ├── FEATURES.md
│   ├── UI_DESIGN_SYSTEM.md
│   ├── AI_ENGINE.md
│   └── ROADMAP.md
└── README.md
```

Write each file in full detail. Be exhaustive. These are your source of truth.
Confirm completion, then begin Phase 1 scaffolding.

---

*TheLedgerBook — Your edge lives on your machine.*
