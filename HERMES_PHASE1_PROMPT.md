# 🏗️ HERMES PHASE 1 PROMPT — TheLedgerBook
**Status:** Phase 0 COMPLETE (45/45 checks passed)  
**Next:** Phase 1 — Foundation Scaffold  
**Path:** /home/ceo/projects/TheLedgerBook  

---

## 🎯 PHASE 1 OBJECTIVE

Bootstrap the full working React app shell. By the end of Phase 1, running `npm run dev` must show:
- The HUD shell (sidebar + topbar + main area) fully styled
- A working Settings page where you can drag-and-drop a Hyperliquid CSV
- Parsed data stored in IndexedDB via Dexie.js
- Zustand store hydrated with parsed trades + computed metrics
- A skeleton Dashboard page (KPI strip with placeholder zeros, equity chart with no data empty state)
- No TypeScript errors. No console errors.

---

## 📋 PHASE 1 TASK LIST (execute in order)

### Task 1.1 — Project Scaffold

```bash
cd /home/ceo/projects/TheLedgerBook
npm create vite@latest . -- --template react-ts --force
npm install

# Core runtime deps
npm install zustand @tanstack/react-query react-router-dom
npm install recharts
npm install @tanstack/react-table
npm install papaparse dexie
npm install framer-motion lucide-react

# Type deps
npm install -D @types/papaparse

# Verify
npm run build
```

After scaffold, **delete** the Vite boilerplate:
- Remove `src/App.css`
- Remove `src/assets/react.svg`
- Clear `src/App.tsx` (replace with your own)
- Clear `src/index.css` (replace with hud-theme.css import)

---

### Task 1.2 — TypeScript Config

Update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Update `vite.config.ts` to add the `@/` alias:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

---

### Task 1.3 — Types (`src/types/`)

Create `src/types/index.ts` with ALL interfaces from `docs/DATA_MODEL.md`. Do not abbreviate. Include:

- `TradeDirection` enum: `'Open Long' | 'Close Long' | 'Open Short' | 'Close Short'`
- `TradeRecord` interface (full)
- `TradeSession` interface (full)
- `AssetStats` interface (full — per asset aggregate)
- `DailyStats` interface (full)
- `PortfolioMetrics` interface (full, including equityCurve and runningDrawdown arrays)
- `PatternAlert` interface: `{ id: string; name: string; severity: 'critical' | 'warning' | 'info'; description: string; affectedSessionIds: string[]; estimatedMonthlyCost: number; }`
- `OllamaConfig` interface: `{ endpoint: string; model: string; isConnected: boolean; }`
- `AppSettings` interface: `{ rValue: number; dateRangeStart: Date | null; dateRangeEnd: Date | null; glowIntensity: number; ollamaConfig: OllamaConfig; watchedFolderPath: string | null; }`

---

### Task 1.4 — HUD Theme CSS (`src/styles/`)

Create `src/styles/hud-theme.css` — this is the ENTIRE design system. No other CSS files needed except component-scoped `<style>` blocks.

It must include:

**1. CSS custom properties** — all from `docs/UI_DESIGN_SYSTEM.md`:
- All `--bg-*` variables
- All `--accent-*` variables  
- `--color-profit`, `--color-loss`, `--color-neutral`
- All `--text-*` variables
- All `--border-*` variables
- `--font-display`, `--font-data`, `--font-ui`
- `--space-1` through `--space-16` (4px base)
- `--radius-sm` through `--radius-panel`
- `--glow-intensity: 1`

**2. Google Fonts import** at the very top:
```css
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=JetBrains+Mono:ital,wght@0,300..800;1,300..800&family=Inter:wght@300..700&display=swap');
```

**3. CSS reset** (box-sizing, margins, font smoothing)

**4. Base body styles** using the CSS vars

**5. Reusable utility classes:**

`.hud-panel` — the primary card component:
```css
.hud-panel {
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--border-panel);
  border-radius: var(--radius-panel);
  position: relative;
  overflow: hidden;
}
/* Scanline overlay */
.hud-panel::after {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.03) 2px,
    rgba(0, 0, 0, 0.03) 4px
  );
  pointer-events: none;
  z-index: 0;
}
/* Top-left corner bracket */
.hud-panel::before {
  content: '';
  position: absolute;
  top: 6px; left: 6px;
  width: 14px; height: 14px;
  border-top: 1px solid var(--accent-primary);
  border-left: 1px solid var(--accent-primary);
  opacity: 0.6;
  z-index: 2;
}
```

`.hud-panel-content` — wraps children above the scanline (z-index: 1, position: relative)

`.hud-panel-header` — panel title row  
`.hud-panel-title` — label style (font-ui, text-secondary, uppercase, letter-spacing)

`.hud-btn-primary` — cyan border button  
`.hud-btn-ghost` — ghost button  

`.text-profit` — color: var(--color-profit)  
`.text-loss` — color: var(--color-loss)  
`.text-accent` — color: var(--accent-primary)  
`.text-muted` — color: var(--text-secondary)  
`.text-dim` — color: var(--text-dim)  

`.font-display` — Orbitron  
`.font-data` — JetBrains Mono  
`.font-ui` — Inter  

`.skeleton-shimmer` — dark shimmer animation (no white, dark surface pulse)

`.glow-text` — text-shadow: 0 0 calc(8px * var(--glow-intensity)) var(--accent-primary)

---

### Task 1.5 — IndexedDB Schema (`src/db/`)

Create `src/db/schema.ts` using Dexie.js:

```ts
import Dexie, { Table } from 'dexie'
import type { TradeRecord, TradeSession } from '@/types'

export class TheLedgerBookDB extends Dexie {
  trades!: Table<TradeRecord>
  sessions!: Table<TradeSession>

  constructor() {
    super('TheLedgerBook')
    this.version(1).stores({
      trades: 'id, timestamp, asset, side, direction, closedPnl, fee',
      sessions: 'sessionId, asset, side, openTime, closeTime, netPnl',
    })
  }
}

export const db = new TheLedgerBookDB()
```

Create `src/db/queries.ts` with helper functions:
- `clearAllData(): Promise<void>` — clears both tables
- `saveTrades(trades: TradeRecord[]): Promise<void>` — bulkPut
- `saveSessions(sessions: TradeSession[]): Promise<void>` — bulkPut
- `getAllTrades(): Promise<TradeRecord[]>` — ordered by timestamp desc
- `getAllSessions(): Promise<TradeSession[]>` — ordered by openTime desc
- `getTradesByAsset(asset: string): Promise<TradeRecord[]>`
- `getSessionsByAsset(asset: string): Promise<TradeSession[]>`
- `getTradesByDateRange(start: Date, end: Date): Promise<TradeRecord[]>`

---

### Task 1.6 — CSV Parser (`src/engine/parser.ts`)

Implement the Hyperliquid CSV parser. This is critical — get it right.

```ts
import Papa from 'papaparse'
import type { TradeRecord, TradeDirection } from '@/types'

// Raw row from Hyperliquid CSV
interface RawHLRow {
  time: string
  coin: string
  side: string      // "B" or "S"
  px: string
  sz: string
  notional: string
  fee: string
  closedPnl: string
  dir: string       // "Open Long", "Close Long", "Open Short", "Close Short"
  hash: string
  crossed: string
  startPosition: string
}

export function parseHyperliquidCSV(file: File): Promise<TradeRecord[]>
```

Rules:
- Use PapaParse with `header: true`, `skipEmptyLines: true`, `dynamicTyping: false`
- Parse `time` field as `new Date(row.time)` — handle both Unix ms and ISO string
- Map `side`: "B" → "buy", "S" → "sell" (case-insensitive)
- All numeric fields: `parseFloat()`, handle NaN → 0
- `crossed`: "true" → true, anything else → false
- Derive `isOpening`: direction includes "Open"
- Derive `isClosing`: direction includes "Close"  
- Derive `isLong`: direction includes "Long"
- Derive `isShort`: direction includes "Short"
- Derive `netPnl`: `closedPnl - Math.abs(fee)` (fees are costs; rebates are negative fees)
- Generate `id` from `hash` if present, else `${coin}-${time}-${Math.random()}`
- Filter out rows with invalid timestamps
- Sort result by timestamp ascending
- Export `getUniqueAssets(trades: TradeRecord[]): string[]`

---

### Task 1.7 — Session Aggregator (`src/engine/aggregator.ts`)

Group raw trades into `TradeSession[]`. This is the most complex piece of the engine.

```ts
import type { TradeRecord, TradeSession } from '@/types'

export function buildSessions(trades: TradeRecord[]): TradeSession[]
```

Algorithm:
1. Sort trades by timestamp ascending
2. Group by `asset`
3. Within each asset, track running position:
   - When position crosses from 0 to non-zero: new session opens
   - When position returns to 0 (or flips): current session closes
4. For each session:
   - `openTime`: timestamp of first fill
   - `closeTime`: timestamp of last fill that brings position to 0
   - `openPrice`: VWAP of all opening fills (weighted by size)
   - `closePrice`: VWAP of all closing fills
   - `side`: 'long' if isLong fills opened it, 'short' if isShort fills opened it
   - `grossPnl`: sum of `closedPnl` across all fills
   - `totalFees`: sum of `Math.abs(fee)` across all fills
   - `netPnl`: `grossPnl - totalFees`
   - `duration`: `closeTime.getTime() - openTime.getTime()` (ms), 0 if still open
   - `size`: max absolute position during session
   - `maxFavorableExcursion`: best unrealized PnL during session (approximate from fills)
   - `maxAdverseExcursion`: worst unrealized PnL during session
   - `rMultiple`: `netPnl / rValue` where rValue comes from settings (default: 100)
5. Sessions with `closeTime === null` are open/active positions

Also export:
- `groupByDay(sessions: TradeSession[]): Map<string, TradeSession[]>` — keyed by "YYYY-MM-DD"
- `groupByAsset(sessions: TradeSession[]): Map<string, TradeSession[]>`
- `groupByMonth(sessions: TradeSession[]): Map<string, TradeSession[]>` — keyed by "YYYY-MM"

---

### Task 1.8 — Metrics Engine (`src/engine/metrics.ts`)

```ts
import type { TradeSession, PortfolioMetrics, AssetStats, DailyStats } from '@/types'

export function computePortfolioMetrics(sessions: TradeSession[]): PortfolioMetrics
export function computeAssetStats(sessions: TradeSession[], asset: string): AssetStats
export function computeDailyStats(sessions: TradeSession[]): DailyStats[]
```

For `computePortfolioMetrics`, implement:
- `winRate`: closed sessions where netPnl > 0 / total closed sessions
- `profitFactor`: sum of winning netPnls / abs(sum of losing netPnls)
- `maxDrawdown`: peak-to-trough on running equity curve (absolute USDC)
- `sharpeRatio`: daily returns mean / daily returns stddev * sqrt(252) — use daily net PnL as daily return
- `sortinoRatio`: mean / downside stddev (only negative daily returns)
- `kellyPercentage`: (winRate - (1 - winRate) / avgWinLossRatio) * 100
- `equityCurve`: array of { date: "YYYY-MM-DD", value: cumulativeNetPnl } sorted by date
- `runningDrawdown`: array of { date: "YYYY-MM-DD", value: drawdownFromPeak } (negative numbers)
- `longestWinStreak` / `longestLossStreak`: computed from chronological session order
- `currentStreak` + `currentStreakType`: count from most recent sessions

Create `src/engine/risk.ts`:
```ts
export function computeDrawdown(equityCurve: number[]): { maxDrawdown: number; maxDrawdownDuration: number; runningDrawdown: number[] }
export function computeSharpe(dailyReturns: number[]): number
export function computeSortino(dailyReturns: number[]): number
export function computeKelly(winRate: number, avgWin: number, avgLoss: number): number
```

---

### Task 1.9 — Zustand Store (`src/store/`)

Create `src/store/useTradeStore.ts`:

```ts
import { create } from 'zustand'
import type { TradeRecord, TradeSession, PortfolioMetrics, AssetStats, AppSettings, PatternAlert } from '@/types'

interface TradeStore {
  // Data
  trades: TradeRecord[]
  sessions: TradeSession[]
  metrics: PortfolioMetrics | null
  assetStats: Map<string, AssetStats>
  
  // UI state
  selectedAssets: string[]
  dateRangeStart: Date | null
  dateRangeEnd: Date | null
  isLoading: boolean
  lastImportedAt: Date | null
  
  // Settings
  settings: AppSettings
  
  // AI / Patterns
  patternAlerts: PatternAlert[]
  
  // Actions
  importTrades: (file: File) => Promise<void>
  clearAllData: () => Promise<void>
  setSelectedAssets: (assets: string[]) => void
  setDateRange: (start: Date | null, end: Date | null) => void
  updateSettings: (partial: Partial<AppSettings>) => void
  
  // Computed helpers
  filteredSessions: () => TradeSession[]
  uniqueAssets: () => string[]
}
```

`importTrades` action must:
1. Set `isLoading: true`
2. Parse CSV with `parseHyperliquidCSV(file)`
3. Build sessions with `buildSessions(trades)`
4. Compute metrics with `computePortfolioMetrics(sessions)`
5. Compute per-asset stats for all unique assets
6. Save to IndexedDB (db.saveTrades, db.saveSessions)
7. Update store state
8. Set `isLoading: false`, `lastImportedAt: new Date()`
9. Handle errors: catch, log, set isLoading false, rethrow

Create `src/store/useSettingsStore.ts` for settings persistence (kept in memory, not localStorage).

---

### Task 1.10 — HUD Shell (`src/components/hud/`)

Create the app shell — this is what the user sees first.

**`src/components/hud/Shell.tsx`** — Root layout:
```tsx
// Layout:
// [Sidebar 220px] [Main content area flex-1]
// Topbar is INSIDE the main content area, not full-width
// Body scrolls within main content, not the whole page
```

CSS layout:
```css
.shell {
  display: flex;
  height: 100dvh;
  background: var(--bg-void);
  overflow: hidden; /* ONE scroll region — main content only */
}
.shell-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.shell-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-6);
  /* Custom scrollbar */
  scrollbar-width: thin;
  scrollbar-color: var(--accent-primary-dim) transparent;
}
```

**`src/components/hud/Sidebar.tsx`** — Left navigation:
- Width: 220px (expanded), 64px (collapsed) — toggle button at bottom
- Logo at top: SVG TLB monogram (design a simple geometric circuit-board style mark with "TLB" letters — cyan on dark)
- Nav items with Lucide icons:
  - LayoutDashboard → Dashboard (`/`)
  - BarChart3 → Performance (`/performance`)
  - Coins → Assets (`/assets`)
  - BookOpen → Journal (`/journal`)
  - CalendarDays → Calendar (`/calendar`)
  - Brain → AI Coach (`/ai`)
  - Settings → Settings (`/settings`)
- Active state: left border `2px solid var(--accent-primary)` + `--accent-primary-glow` background
- Bottom section: Ollama status indicator (pulsing green dot if connected, dim red if not)
- Collapsed state: show icons only, tooltip on hover with nav label

**`src/components/hud/Topbar.tsx`** — Top bar in main area:
- Left: Current page title (from route)
- Center: Global date range display (e.g. "Jan 1 – Jun 29, 2026")
- Right: Last import timestamp + refresh button icon + data count badge ("2,341 trades · 187 sessions")
- Height: 56px, border-bottom: 1px solid var(--border-panel)

---

### Task 1.11 — Router (`src/App.tsx`)

```tsx
import { HashRouter, Routes, Route } from 'react-router-dom'
import Shell from '@/components/hud/Shell'
import Dashboard from '@/pages/Dashboard'
import Settings from '@/pages/Settings'
// ... lazy-load other pages

export default function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          {/* Stub routes for phase 1 — show "Coming in Phase 2" placeholder */}
          <Route path="/performance" element={<ComingSoon page="Performance Analytics" />} />
          <Route path="/assets" element={<ComingSoon page="Asset Breakdown" />} />
          <Route path="/journal" element={<ComingSoon page="Trade Journal" />} />
          <Route path="/calendar" element={<ComingSoon page="Calendar" />} />
          <Route path="/ai" element={<ComingSoon page="AI Coach" />} />
        </Routes>
      </Shell>
    </HashRouter>
  )
}
```

`ComingSoon` component: HUD panel with the page name, an animated "PHASE 2" badge, and a checklist of features coming.

---

### Task 1.12 — Settings Page (`src/pages/Settings.tsx`)

The entry point of the whole app. This is where users import their CSV.

Sections (as HUD panels, stacked vertically):

**1. Data Import Panel**
- Large drag-and-drop zone: dashed cyan border, "DROP HYPERLIQUID CSV HERE" in Orbitron
- File input fallback button
- After import: show success state with import stats (X trades, Y sessions, date range)
- Error state: show red panel with parse error message
- "Clear All Data" button (with confirmation) → calls store.clearAllData()

**2. Ollama Configuration Panel**
- Endpoint input (default: http://localhost:11434)
- Model name input (default: llama3)
- "Test Connection" button → fetches /api/tags from Ollama, shows available models
- Connection status: pulsing green "CONNECTED" or red "OFFLINE"
- If connected and models found: dropdown to select active model

**3. Trading Parameters Panel**
- R Value: number input (default: 100 USDC) — used for R-multiple calculation
- HUD Glow Intensity: range slider 0–2 (default 1) → updates `--glow-intensity` CSS var live

**4. Data Status Panel**
- Shows: Total trades in DB, Total sessions, Date range of data, Last imported
- All via IndexedDB counts (not from Zustand — verify DB directly)

---

### Task 1.13 — Dashboard Page (Skeleton) (`src/pages/Dashboard.tsx`)

The main page. For Phase 1, implement the KPI strip and equity chart. Other widgets are placeholders.

**KPI Strip** (6 cards in a responsive grid):
- Net PnL (USDC) — green if positive, red if negative, large Orbitron number
- Win Rate (%) — shown as XX.X%
- Profit Factor — XX.XX
- Max Drawdown (USDC) — always red
- Total Sessions — integer count
- Total Fees (USDC) — shown as negative cost

Each KPI card:
- Uses `.hud-panel` 
- Number animates from 0 on mount (requestAnimationFrame count-up, 800ms)
- Label in small caps, `--text-secondary`
- Subtle arrow + percentage change vs prior period (Phase 2 — show placeholder for now)

**Empty state** (when no trades imported):
- Centered in the dashboard area
- Animated arrows pointing toward the sidebar Settings link
- Text: "NO TRADE DATA DETECTED" in Orbitron
- Sub-text: "Import your Hyperliquid CSV in Settings to begin analysis"
- Subtle pulsing glow effect

**Equity Curve Placeholder Panel**:
- Full-width hud-panel
- If no data: show "EQUITY CURVE — AWAITING DATA" with a flat zeroed line
- If data: render Recharts AreaChart with:
  - `stroke="var(--accent-primary)"`
  - `fill="url(#equityGradient)"` — define a SVG gradient from cyan (20% opacity) to transparent
  - Custom tooltip styled as HUD panel
  - Dark grid: `stroke="rgba(255,255,255,0.04)"`
  - Axis text: font-data, 11px, text-dim

---

### Task 1.14 — Entry Point (`src/main.tsx`)

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/styles/hud-theme.css'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

Update `index.html`:
- Title: `TheLedgerBook`
- Meta description: "Hyperliquid trade analytics terminal"
- Favicon: inline SVG data URI (simple TLB geometric mark)
- `background-color="#080c14"` on `<body>` to prevent white flash

---

## ✅ PHASE 1 COMPLETION CRITERIA

Run this verification checklist before committing:

```bash
# Must pass:
npm run build          # Zero TypeScript errors, zero build errors
npm run typecheck      # npx tsc --noEmit

# Manual checks:
# 1. npm run dev → page loads at localhost:5173
# 2. HUD shell visible: sidebar + topbar + dark void background
# 3. Navigate all 7 routes — no crashes
# 4. Settings page: drag-and-drop zone renders
# 5. Import a Hyperliquid CSV → success state shows
# 6. Navigate to Dashboard → KPI cards show computed values
# 7. No console errors
# 8. No TypeScript errors (strict mode)
```

---

## 📁 EXPECTED FILE TREE AFTER PHASE 1

```
src/
├── styles/
│   └── hud-theme.css
├── types/
│   └── index.ts
├── db/
│   ├── schema.ts
│   └── queries.ts
├── engine/
│   ├── parser.ts
│   ├── aggregator.ts
│   ├── metrics.ts
│   └── risk.ts
├── store/
│   ├── useTradeStore.ts
│   └── useSettingsStore.ts
├── components/
│   └── hud/
│       ├── Shell.tsx
│       ├── Sidebar.tsx
│       └── Topbar.tsx
├── pages/
│   ├── Dashboard.tsx
│   └── Settings.tsx
├── App.tsx
└── main.tsx
```

---

## ⚠️ REMINDERS

- `strict: true` — zero any, zero implicit any
- No Tailwind, no MUI, no Chakra, no Radix
- Custom CSS only (hud-theme.css + component-scoped styles)
- No localStorage / sessionStorage
- All metrics computed in `src/engine/` — never in components
- Commit when done: `git add -A && git commit -m "feat(phase-1): foundation scaffold — HUD shell, engine, settings import"`

---

*Phase 1 complete = the machine boots. Phase 2 = it shows you the truth.*
