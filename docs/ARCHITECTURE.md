# ARCHITECTURE.md — TheLedgerBook

> Version: 1.0.0 | Owner: TheLedgerBook Team | Last Updated: 2026-06-29

## Overview

TheLedgerBook is a **local-first single-page application** built with React + Vite + TypeScript. It runs entirely in the browser with no backend server. All data persists in IndexedDB. AI features connect to a local Ollama instance via HTTP.

## Technology Stack

### Frontend

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Framework | React | 18.x | Component-based UI |
| Build Tool | Vite | 5.x | Fast dev server + production bundling |
| Language | TypeScript | 5.x | Type safety, `strict: true` |
| State (Sync) | Zustand | 4.x | Global client state (settings, filters, UI state) |
| State (Async) | TanStack React Query | 5.x | Server-state pattern for derived data, caching, refetch |
| Routing | React Router | 6.x | Hash-based routing (no server needed) |
| Charts | Recharts | 2.x | Primary charting library (line, bar, area, scatter) |
| Custom Viz | D3 (shape, scale, time-format) | 7.x | Custom visualizations (heatmaps, box plots, correlation matrix) |
| Tables | TanStack Table | 8.x | Headless table with sorting, filtering, pagination, virtualization |
| Animations | Framer Motion | 10.x | Page transitions, panel entrance, micro-interactions |
| Icons | Lucide React | Latest | Consistent icon set (no emoji icons) |
| UI | Custom CSS + CSS Variables | — | No Tailwind, no MUI, no Chakra, no Radix |

### Data Layer

| Layer | Technology | Purpose |
|---|---|---|
| CSV Parsing | PapaParse | Parse Hyperliquid CSV exports |
| Storage | Dexie.js | IndexedDB wrapper — schema, queries, indexing |
| File Watching | File System Access API | Watch folder for new CSV files (Chromium only) |
| Drag & Drop | Native HTML5 DnD API | CSV file drag-and-drop import |

### AI Layer

| Layer | Technology | Purpose |
|---|---|---|
| LLM Runtime | Ollama (localhost:11434) | Local LLM inference — default endpoint |
| HTTP Client | Fetch API | POST to Ollama `/api/generate` |
| Prompt Templates | Static TypeScript strings | Templated prompts for each analysis type |

### No Backend

TheLedgerBook has **zero server-side components**. There is no Express, no FastAPI, no database server. Everything runs in the browser:
- CSV parsing: client-side PapaParse
- Metrics computation: `src/engine/` (pure TypeScript)
- Storage: IndexedDB (browser-native)
- AI: Ollama (separate local process, user-managed)

---

## Project Structure

```
TheLedgerBook/
├── docs/                        # Phase 0 documentation (these files)
│   ├── VISION.md
│   ├── ARCHITECTURE.md          # ← this file
│   ├── DATA_MODEL.md
│   ├── FEATURES.md
│   ├── UI_DESIGN_SYSTEM.md
│   ├── AI_ENGINE.md
│   └── ROADMAP.md
├── public/                      # Static assets
│   ├── favicon.svg
│   └── fonts/                   # Self-hosted fonts (Orbitron, JetBrains Mono, Inter)
├── src/
│   ├── main.tsx                 # React entry point
│   ├── App.tsx                  # Root component (router + layout)
│   │
│   ├── components/              # Reusable UI components
│   │   ├── hud/                 # Holographic HUD shell
│   │   │   ├── Sidebar.tsx      # Collapsible navigation sidebar
│   │   │   ├── Topbar.tsx       # Top bar (breadcrumb, date range, settings quick-access)
│   │   │   ├── Shell.tsx        # Layout wrapper (sidebar + topbar + main)
│   │   │   ├── Panel.tsx        # Reusable glass panel container
│   │   │   ├── KPI.tsx          # Animated KPI counter card
│   │   │   └── Scanlines.tsx    # Subtle scanline grid overlay
│   │   │
│   │   ├── charts/              # Chart components
│   │   │   ├── EquityCurve.tsx
│   │   │   ├── PnLHeatmap.tsx
│   │   │   ├── DrawdownChart.tsx
│   │   │   ├── HoldTimeScatter.tsx
│   │   │   ├── SessionHistogram.tsx
│   │   │   ├── TimeOfDayMatrix.tsx
│   │   │   ├── AssetCorrelation.tsx
│   │   │   ├── BoxPlot.tsx
│   │   │   └── ProfitFactorBars.tsx
│   │   │
│   │   ├── tables/              # Table components
│   │   │   ├── SessionsTable.tsx    # TanStack Table for sessions
│   │   │   ├── TradesTable.tsx      # Raw trades table
│   │   │   └── columns/             # Column definitions
│   │   │       ├── sessionColumns.ts
│   │   │       └── tradeColumns.ts
│   │   │
│   │   ├── ai/                  # AI UI components
│   │   │   ├── AICommentary.tsx     # Inline session commentary
│   │   │   ├── AIChat.tsx           # Chat interface
│   │   │   ├── PatternCards.tsx     # Pattern detector results
│   │   │   └── DailySummary.tsx     # Daily summary panel
│   │   │
│   │   ├── calendar/            # Calendar view components
│   │   │   ├── MonthCalendar.tsx
│   │   │   ├── DayDrawer.tsx
│   │   │   └── WeeklySummary.tsx
│   │   │
│   │   └── settings/            # Settings page components
│   │       ├── CSVImport.tsx
│   │       ├── OllamaConfig.tsx
│   │       └── DataManagement.tsx
│   │
│   ├── pages/                   # Route-level page components
│   │   ├── Dashboard.tsx
│   │   ├── Analytics.tsx
│   │   ├── AssetBreakdown.tsx
│   │   ├── TradeJournal.tsx
│   │   ├── AICoach.tsx
│   │   ├── CalendarView.tsx
│   │   └── Settings.tsx
│   │
│   ├── store/                   # Zustand state management
│   │   ├── index.ts             # Combined store
│   │   ├── settingsSlice.ts     # Settings state
│   │   ├── dataSlice.ts         # Trade data state (raw + derived)
│   │   ├── uiSlice.ts           # UI state (sidebar open, active page, modals)
│   │   └── aiSlice.ts           # AI state (connection, commentary cache)
│   │
│   ├── engine/                  # Pure TypeScript analytics engine
│   │   ├── parser.ts            # CSV → TradeRecord[]
│   │   ├── metrics.ts           # Session reconstruction + portfolio metrics
│   │   ├── aggregator.ts        # Group by day/week/month/asset/side
│   │   └── risk.ts              # Drawdown, Sharpe, Sortino, Kelly, etc.
│   │
│   ├── ai/                      # Ollama integration
│   │   ├── client.ts            # HTTP client for Ollama API
│   │   ├── prompts.ts           # Prompt templates
│   │   └── detectors.ts         # 8 heuristic pattern detectors
│   │
│   ├── db/                      # Dexie.js schema & queries
│   │   ├── schema.ts            # Database schema (tables, indexes)
│   │   ├── queries.ts           # Common query functions
│   │   └── migrations.ts        # Schema migrations
│   │
│   ├── types/                   # TypeScript type definitions
│   │   ├── trade.ts             # TradeRecord, TradeDirection
│   │   ├── session.ts           # TradeSession
│   │   ├── metrics.ts           # PortfolioMetrics, AssetMetrics, DailyStats
│   │   ├── patterns.ts          # PatternDetectionResult
│   │   └── settings.ts          # Settings interface
│   │
│   ├── utils/                   # Utility functions
│   │   ├── formatters.ts        # Number, currency, date formatting
│   │   ├── colors.ts            # PnL color mapping, asset color palette
│   │   ├── time.ts              # Date math, duration formatting
│   │   └── constants.ts         # Magic numbers, thresholds, defaults
│   │
│   └── styles/                  # CSS
│       ├── variables.css        # CSS custom properties (design tokens)
│       ├── reset.css            # CSS reset/normalize
│       ├── global.css           # Global styles, font imports
│       ├── hud.css              # HUD shell, panels, glass effects
│       ├── charts.css           # Chart-specific styles
│       ├── tables.css           # Table styles
│       ├── ai.css               # AI component styles
│       └── animations.css       # Keyframe animations, transitions
│
├── index.html                   # Vite entry HTML
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration (strict: true)
├── package.json
├── README.md
└── .gitignore
```

---

## Component Architecture

### State Flow

```
┌─────────────────────────────────────────────────┐
│                   Zustand Store                   │
│                                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────┐ ┌────────┐  │
│  │ Settings │ │  Data    │ │  UI  │ │   AI   │  │
│  │  Slice   │ │  Slice   │ │ Slice│ │  Slice │  │
│  └────┬─────┘ └────┬─────┘ └──┬───┘ └───┬────┘  │
│       │            │          │          │        │
└───────┼────────────┼──────────┼──────────┼────────┘
        │            │          │          │
        ▼            ▼          ▼          ▼
┌───────────┐ ┌──────────┐ ┌───────┐ ┌──────────┐
│ Settings  │ │Dashboard │ │ HUD   │ │ AI Coach │
│   Page    │ │  Page    │ │ Shell │ │   Page   │
└───────────┘ └──────────┘ └───────┘ └──────────┘
```

### Data Loading Pipeline

```
CSV Import (drag or file picker)
    │
    ▼
PapaParse → raw objects
    │
    ▼
engine/parser.ts → TradeRecord[] (validated, derived fields)
    │
    ▼
dexie.trades.bulkPut() → IndexedDB
    │
    ▼
engine/metrics.ts → TradeSession[] (session reconstruction)
    │
    ▼
dexie.sessions.bulkPut() → IndexedDB
    │
    ▼
engine/aggregator.ts → daily/weekly/monthly aggregations
    │
    ▼
dexie.dailyStats.bulkPut() → IndexedDB
    │
    ▼
engine/risk.ts → PortfolioMetrics
    │
    ▼
Zustand store.dataSlice.setMetrics()
    │
    ▼
React re-render → all components read from store
```

### Page Component Dependencies

```
Dashboard
├── KPI Strip ← PortfolioMetrics
├── EquityCurve ← equityCurve[]
├── PnLHeatmap ← dailyPnL[]
├── TopBottomAssets ← assetBreakdown
├── DrawdownChart ← runningDrawdown[]
├── SessionHistogram ← sessions[].netPnl
└── RecentSessions ← sessions[] (last 10)

Analytics
├── TimeOfDayMatrix ← timeOfDayMatrix
├── StreakAnalysis ← sessions[] (chronological)
├── HoldTimeScatter ← sessions[] (holdTime, pnl)
├── BoxPlots ← sessions[] per asset
├── ProfitFactorBars ← assetBreakdown
├── LongShortComparison ← assetBreakdown
└── FeeAnalysis ← totalFees + dailyFee array

AssetBreakdown
├── AssetSelector ← assets[] from sessions
├── AssetDeepDive ← sessions + metrics for selected asset
└── AssetCorrelation ← correlation matrix

TradeJournal
├── SessionsTable ← sessions[]
├── TradesTable ← trades[]
└── Tagging/Notes ← IndexedDB

AICoach
├── PatternCards ← PatternDetectionResult[]
├── AIChat ← Ollama client
└── DailySummary ← Ollama client

CalendarView
├── MonthCalendar ← dailyStats[]
├── DayDrawer ← session[] for selected day
└── WeeklySummary ← dailyStats[] for selected week

Settings
├── CSVImport → triggers data loading pipeline
├── OllamaConfig → sets store.settingsSlice
├── RValueConfig → sets store.settingsSlice
└── DataManagement → clears IndexedDB
```

---

## Routing

Hash-based routing (no server needed for SPA):

```
#/                          → Dashboard (redirect)
#/dashboard                 → Dashboard page
#/analytics                 → Performance Analytics page
#/assets                    → Asset Breakdown page
#/assets/:asset             → Asset Deep Dive (single asset)
#/journal                   → Trade Journal (sessions table)
#/journal/trades            → Raw Trades table
#/ai-coach                  → AI Coach page
#/calendar                  → Calendar view
#/calendar/:date            → Calendar with specific date selected
#/settings                  → Settings page
```

---

## Performance Strategy

### Bundle Optimization

- **Code splitting:** Route-level lazy loading via `React.lazy()` + `Suspense`
- **Tree shaking:** Vite handles this automatically for ESM imports
- **Vendor chunking:** Separate chunks for Recharts, D3, PapaParse, Dexie
- **Font loading:** Self-hosted fonts with `font-display: swap` + preload links

### Runtime Performance

| Concern | Solution |
|---|---|
| Large tables (50K+ rows) | TanStack Table virtual scrolling (`@tanstack/react-virtual`) |
| Chart re-renders | `React.memo` on chart components, `useMemo` for data transformations |
| Session reconstruction | Web Worker for heavy CSV processing (>10K trades) |
| IndexedDB queries | Proper indexing per DATA_MODEL.md schema |
| CSS performance | No `backdrop-filter: blur()` on data-updating panels (see UI_DESIGN_SYSTEM.md) |
| Animation budget | `will-change` hints, hardware-accelerated transforms only |

### Memory

- IndexedDB handles large datasets (100K+ trades) without memory pressure
- Web Worker for CSV parsing keeps main thread responsive
- Virtual scrolling limits DOM nodes to visible viewport + buffer

---

## Error Handling Strategy

### Layers

```
┌────────────────────────────────────────┐
│           React Error Boundaries        │  ← Catches render crashes
├────────────────────────────────────────┤
│         Try/Catch in async flows        │  ← API calls, IndexedDB ops
├────────────────────────────────────────┤
│        Validation layers                │  ← CSV parsing, data integrity
├────────────────────────────────────────┤
│      Defensive component rendering      │  ← Null checks, fallback UI
└────────────────────────────────────────┘
```

### Specific Strategies

| Failure | Handling |
|---|---|
| CSV parse error | Show specific error message + line number. Offer to skip bad rows or abort. |
| IndexedDB full | Show storage usage. Offer to purge old data. |
| Ollama unreachable | Graceful degradation: all AI features show "Connect Ollama" state. No errors. |
| Corrupted IndexedDB | Detect on load, offer reset + re-import. |
| Browser incompatible | Detect File System Access API availability. Hide watch-folder feature on Firefox/Safari. |
| Large file (>100MB CSV) | Warn user, process in chunks via Web Worker with progress bar. |

---

## Testing Strategy

| Layer | Tool | What |
|---|---|---|
| Engine (pure TS) | Vitest | Unit tests for parser, metrics, aggregator, risk, detectors |
| Components | Vitest + React Testing Library | Render tests, interaction tests |
| Integration | Vitest | CSV import → store update → component render flow |
| E2E | Playwright | Full user flows: import → dashboard → analytics → settings |
| Visual | Playwright screenshots | Regression testing for chart rendering, HUD theme |

### Test Coverage Targets

- `src/engine/`: 95%+ coverage (pure functions, easy to test)
- `src/ai/detectors.ts`: 100% coverage (heuristic logic with clear inputs/outputs)
- `src/store/`: 80%+ coverage
- Components: 60%+ coverage (critical paths only)

---

## Build & Deployment

### Development

```bash
npm run dev        # Vite dev server at localhost:5173
```

### Production Build

```bash
npm run build      # Vite production build → dist/
npm run preview    # Preview production build locally
```

### Distribution

TheLedgerBook is distributed as static files:
- `dist/` folder can be served by any static file server (nginx, `python -m http.server`, etc.)
- No server-side rendering — fully client-side SPA
- Can be packaged as Tauri desktop app in future Phase 9

---

## Constraints (Non-Negotiable)

1. **Hyperliquid ONLY.** No generic broker abstractions. The data model, metrics, and AI prompts are Hyperliquid-specific.
2. **Local first.** No external API calls except Ollama (localhost). No telemetry. No analytics.
3. **Dark HUD theme only.** No light mode. No theme toggle. No system preference detection for light mode.
4. **TypeScript `strict: true`.** No `any` types. No implicit any. No `@ts-ignore` without documented justification.
5. **All metrics in `src/engine/`.** No business logic in components. Components are pure view + event handlers.
6. **AI features are optional.** The app is 100% functional without Ollama running. AI panels degrade gracefully.
7. **No external UI libraries.** Custom CSS only. No Tailwind, MUI, Chakra, Radix, Ant Design, or Bootstrap.
8. **Virtual scrolling for tables with >500 rows.** Never render all rows into DOM at once.
9. **Conventional commits:** `feat(phase-N): description` format. One commit per logical unit.
10. **README.md stays updated** with setup instructions, development workflow, and project status.

---

## Technology Decisions Log

| Decision | Choice | Rationale | Date |
|---|---|---|---|
| State management | Zustand + React Query | Zustand for UI/settings state, React Query for async data caching. Redux Toolkit is overkill for this scope. | 2026-06-29 |
| Charts | Recharts (primary) + D3 (custom) | Recharts covers 80% of chart needs with simple React components. D3 for heatmaps and box plots where Recharts falls short. | 2026-06-29 |
| Table | TanStack Table v8 | Headless, type-safe, virtual scrolling support. Far superior to react-table v7. | 2026-06-29 |
| Storage | IndexedDB via Dexie.js | Browser-native, no server needed. Dexie provides clean Promise-based API. localStorage insufficient for 50K+ records. | 2026-06-29 |
| Routing | Hash-based React Router | No server routing needed. Hash-based avoids 404 on refresh for static file serving. | 2026-06-29 |
| Animations | Framer Motion | Declarative, performant, well-supported. CSS animations for simple transitions. | 2026-06-29 |
| Icons | Lucide React | Consistent, tree-shakeable, MIT-licensed. No emoji icons in production UI. | 2026-06-29 |
| CSV parsing | PapaParse | Battle-tested, handles edge cases (quotes, multiline, encoding). 10x faster than DIY regex. | 2026-06-29 |
| AI | Ollama (HTTP API) | Local first. No API keys. User controls model. Open-source. | 2026-06-29 |
| CSS approach | Custom CSS + CSS Variables | No Tailwind (constraint #7). CSS Variables for theming. Single-file component styles co-located with components (CSS Modules optional). | 2026-06-29 |
| Testing | Vitest + Playwright | Vitest for unit/integration (native ESM, Vite-compatible). Playwright for E2E (real browser). | 2026-06-29 |
