# ROADMAP.md — TheLedgerBook

> Version: 1.0.0 | Owner: TheLedgerBook Team | Last Updated: 2026-06-29

## Overview

TheLedgerBook is built in 5 phases. Each phase produces a working, shippable increment. No phase begins until the previous phase is complete, tested, and committed.

**Golden rule:** Git commit after each phase: `feat(phase-N): description`

---

## Phase 1 — Foundation

**Goal:** Scaffold the project, establish the HUD theme, build the data engine.

**Status:** ⬜ Not started

### Tasks

- [ ] **1.1** Vite + React + TypeScript scaffold
  - Run `npm create vite@latest . -- --template react-ts`
  - Configure `tsconfig.json` with `strict: true`
  - Install all dependencies per package.json
  - Verify: `npm run dev` serves blank app at localhost:5173

- [ ] **1.2** HUD theme CSS
  - Create `src/styles/variables.css` with all CSS custom properties from UI_DESIGN_SYSTEM.md
  - Create `src/styles/reset.css` — minimal CSS reset (no normalize.css dependency)
  - Create `src/styles/global.css` — import reset + variables + font faces
  - Verify: opening the app shows dark background with correct fonts loaded

- [ ] **1.3** Shell layout
  - Implement `components/hud/Sidebar.tsx` — 220px sidebar with nav items, logo, Ollama indicator
  - Implement `components/hud/Topbar.tsx` — 48px top bar with page title and settings link
  - Implement `components/hud/Shell.tsx` — grid layout wrapper (sidebar + topbar + main)
  - Implement router in `App.tsx` with page stubs (empty placeholder components)
  - Verify: sidebar navigation changes the page content area

- [ ] **1.4** CSV Parser (`engine/parser.ts`)
  - Implement `parseHyperliquidCSV()` using PapaParse
  - Implement field normalization (side, direction, dates)
  - Implement derived field computation (isOpening, isClosing, isLong, isShort, netPnl)
  - Implement validation per DATA_MODEL.md
  - Write unit tests: valid CSV → correct TradeRecord[], invalid CSV → errors with line numbers
  - Verify: run `npx vitest src/engine/parser.test.ts` — all pass

- [ ] **1.5** Metrics Engine
  - Implement `engine/metrics.ts` — session reconstruction, VWAP, MFE/MAE, R-multiple
  - Implement `engine/aggregator.ts` — daily/weekly/monthly/asset/side aggregations
  - Implement `engine/risk.ts` — all risk metrics (Sharpe, Sortino, Kelly, drawdown, etc.)
  - Write unit tests for all functions
  - Verify: `npx vitest src/engine/` — all pass, coverage > 90%

- [ ] **1.6** IndexedDB Schema (`db/schema.ts`)
  - Define Dexie.js schema per DATA_MODEL.md
  - Implement `db/queries.ts` — common query functions
  - Verify: can open database, add/query/delete records

- [ ] **1.7** Zustand Store
  - Implement `store/settingsSlice.ts` — Ollama config, R-value, glow intensity, date range
  - Implement `store/dataSlice.ts` — raw trades, sessions, metrics, loading/error state
  - Implement `store/uiSlice.ts` — sidebar state, active page, modal state
  - Implement `store/aiSlice.ts` — connection status, commentary cache

- [ ] **1.8** Settings Page with CSV Import
  - Implement `components/settings/CSVImport.tsx` — drag-and-drop zone, file picker, paste area
  - Implement full import pipeline: CSV → parser → IndexedDB → metrics → store
  - Implement `components/settings/OllamaConfig.tsx` — endpoint, model, test button
  - Implement `components/settings/DataManagement.tsx` — storage usage display, reset button
  - Verify: import sample CSV → see parsed data in IndexedDB → metrics appear in store

**Phase 1 exit criteria:**
- [ ] App compiles and runs with `npm run dev`
- [ ] All tests pass (`npx vitest run`)
- [ ] CSV import pipeline works end-to-end
- [ ] Imported data persists across page refreshes
- [ ] HUD shell renders with dark theme
- [ ] TypeScript `strict: true` with zero errors

**Commit:** `feat(phase-1): foundation — scaffold, HUD theme, data engine, CSV import`

---

## Phase 2 — Core Dashboard

**Goal:** Build the main dashboard page and essential data views.

**Status:** ⬜ Not started

### Tasks

- [ ] **2.1** Portfolio KPI Strip
  - Implement `components/hud/KPI.tsx` — animated number counter
  - Implement KPI strip with 6 cards (Net PnL, Win Rate, Profit Factor, Max Drawdown, Sessions, Fees)
  - Animate on mount: count-up from 0, 800ms ease-out
  - Color coding: green for profit, red for loss/drawdown
  - Verify: KPIs animate on page load with correct values

- [ ] **2.2** Equity Curve Chart
  - Implement `components/charts/EquityCurve.tsx` using Recharts AreaChart
  - Net/Gross toggle button
  - Tooltip with exact date + value
  - Green fill above zero, red below zero
  - Verify: chart renders with sample data, toggle works

- [ ] **2.3** PnL Calendar Heatmap
  - Implement `components/charts/PnLHeatmap.tsx`
  - GitHub-style contribution grid
  - 5-color scale (red → gray → green)
  - Month labels, hover tooltips, click to navigate
  - Verify: renders year calendar, click navigates

- [ ] **2.4** Asset Breakdown Page
  - Implement `components/charts/ProfitFactorBars.tsx`
  - Implement `pages/AssetBreakdown.tsx` with asset selector (multi-select chips)
  - Per-asset metrics cards
  - Verify: select asset → see detailed breakdown

- [ ] **2.5** Sessions Table
  - Implement `components/tables/SessionsTable.tsx` using TanStack Table v8
  - All columns from FEATURES.md
  - Sorting, filtering (per-column + global search)
  - Row expansion (show fills)
  - Color-coded rows by PnL
  - Pagination: 50 rows default
  - Verify: sort by PnL, filter by asset, expand row → see fills

- [ ] **2.6** Daily Stats Page (initial)
  - Daily net PnL bar chart
  - Daily metrics summary cards
  - Verify: change date → see correct stats

**Phase 2 exit criteria:**
- [ ] Dashboard page renders with all 7 panels
- [ ] Session table supports sort, filter, expand
- [ ] Asset breakdown shows per-asset metrics
- [ ] 60fps rendering with 5K sessions loaded
- [ ] All components have loading and empty states

**Commit:** `feat(phase-2): core dashboard — KPIs, charts, sessions table, asset breakdown`

---

## Phase 3 — Analytics Pages

**Goal:** Deep-dive analytics, time-based patterns, fee analysis.

**Status:** ⬜ Not started

### Tasks

- [ ] **3.1** Time-of-Day Heatmap
  - Implement 24×7 grid (hours × days)
  - Color: avg PnL or win rate (toggleable)
  - Column/row totals
  - Verify: renders correctly for multi-month data

- [ ] **3.2** Hold Time Scatter Plot
  - Implement `components/charts/HoldTimeScatter.tsx`
  - Logarithmic x-axis, color by asset
  - Hover tooltip with full session details
  - Trend line (toggleable)
  - Verify: dots appear, hover shows details

- [ ] **3.3** Session Distribution Histogram
  - Implement `components/charts/SessionHistogram.tsx`
  - Auto-calculated buckets (20-30 bins)
  - Green/red bars by bucket range
  - Vertical zero line
  - Verify: distribution looks correct for sample data

- [ ] **3.4** Streak Analysis
  - Timeline visualization of win/loss streaks
  - Summary cards: longest streaks, current streak
  - Streak length distribution chart
  - Verify: streak timeline matches manual calculation

- [ ] **3.5** Fee Analysis
  - Fee drag gauge (semi-circular)
  - Cumulative fees line chart
  - Rebate tracking (moving average)
  - Fee/PnL per asset scatter
  - Verify: gauge shows correct percentage, charts match data

- [ ] **3.6** Long/Short Comparison
  - Side-by-side bar charts per asset
  - Win rate comparison table
  - Aggregate L/S summary cards
  - Verify: long vs short breakdown matches data

**Phase 3 exit criteria:**
- [ ] All 6 analytics panels render with correct data
- [ ] Time-of-day heatmap and hold time scatter are interactive
- [ ] Fee analysis gauge accurately reflects fee ratio
- [ ] All chart tooltips show correct values
- [ ] Analytics page handles edge cases (single session, no shorts, no longs)

**Commit:** `feat(phase-3): analytics — time-of-day, hold time, streaks, fee analysis`

---

## Phase 4 — AI Coach

**Goal:** Ollama integration, heuristic pattern detectors, AI chat.

**Status:** ⬜ Not started

### Tasks

- [ ] **4.1** Ollama HTTP Client
  - Implement `ai/client.ts` per AI_ENGINE.md spec
  - Connection test (`/api/tags` endpoint)
  - Generation with timeout, error handling
  - Verify: test connection shows green/red dot, generation returns text

- [ ] **4.2** Prompt Templates
  - Implement all prompts in `ai/prompts.ts`
  - Session commentary, daily summary, pattern detection, chat system prompt
  - Verify: each template renders with interpolated variables

- [ ] **4.3** Heuristic Detectors
  - Implement all 8 detectors in `ai/detectors.ts`
  - Write unit tests for each detector (100% coverage target)
  - Implement `runAllDetectors()` aggregator
  - Verify: detectors correctly flag patterns in test data

- [ ] **4.4** Session Commentary
  - "Generate" button per session row in sessions table
  - Inline AI commentary display (electric violet accent)
  - IndexedDB caching (don't regenerate unnecessarily)
  - Bulk generate for filtered sessions
  - Graceful offline state
  - Verify: click generate → see commentary → refresh page → commentary persists

- [ ] **4.5** Daily Summary
  - "Generate Summary" button on daily stats
  - 2-paragraph output (objective + actionable)
  - Browse past summaries by date
  - Verify: generate summary, browse to different date, see cached summary

- [ ] **4.6** AI Coach Page
  - Implement `components/ai/PatternCards.tsx` — detector results display
  - Pattern cards with severity badges, descriptions, session counts
  - "View Sessions" button filters session table
  - Optional "AI Analysis" for LLM-enhanced pattern review
  - Verify: patterns appear, severity badges are correct, "View Sessions" works

- [ ] **4.7** AI Chat
  - Implement `components/ai/AIChat.tsx` — chat interface
  - Collapsible panel (bottom-right)
  - Chat history in IndexedDB (last 50 messages)
  - Context builder with trade data injection
  - Example queries as quick-start buttons
  - Verify: ask question → get data-driven response

**Phase 4 exit criteria:**
- [ ] Ollama connection test works
- [ ] All 8 detectors run and return correct results
- [ ] Session commentary generates and caches
- [ ] AI Chat answers questions about trade data
- [ ] All AI features gracefully handle Ollama offline
- [ ] No errors, no broken UI when Ollama is not running

**Commit:** `feat(phase-4): AI coach — Ollama integration, detectors, commentary, chat`

---

## Phase 5 — Polish

**Goal:** Calendar view, tagging, CSV export, performance optimization, empty states, onboarding.

**Status:** ⬜ Not started

### Tasks

- [ ] **5.1** Calendar View
  - Implement `components/calendar/MonthCalendar.tsx` — month grid
  - Implement `components/calendar/DayDrawer.tsx` — day detail slide-in panel
  - Implement `components/calendar/WeeklySummary.tsx` — weekly metrics
  - Month navigation, "Today" button
  - Click day → open drawer with sessions + timeline
  - Verify: navigate months, click days, see correct session data

- [ ] **5.2** Session Tagging & Notes
  - Inline tag input per session (chips, autocomplete existing tags)
  - Markdown notes per session (expand row → notes field)
  - Bulk tag selected sessions
  - Filter sessions by tag
  - Auto-save on blur (debounced 500ms)
  - Verify: add tag, filter by tag, add notes, refresh → persists

- [ ] **5.3** CSV Export
  - "Export" button in settings
  - Export all sessions as CSV (PapaParse unparse)
  - Or export filtered/subset
  - Download via Blob + URL.createObjectURL
  - Verify: export → download → re-import → data matches

- [ ] **5.4** Keyboard Shortcuts
  - `Ctrl/Cmd + K`: Command palette (search + navigate)
  - `1-7`: Navigate to pages (Dashboard=1, Analytics=2, etc.)
  - `Esc`: Close drawer/modal
  - `/`: Focus search bar
  - `?`: Show keyboard shortcuts overlay
  - Verify: each shortcut works, overlay shows all shortcuts

- [ ] **5.5** Empty States & Onboarding
  - First-launch welcome screen: animated logo, "Drag your Hyperliquid CSV here to get started"
  - Every empty panel shows helpful message, not blank space
  - Settings page has guided tooltips for first-time setup
  - Verify: clear all data → see onboarding → import → onboarding disappears

- [ ] **5.6** Performance Optimization
  - React.memo on chart components and table rows
  - useMemo for expensive data transformations
  - Virtual scrolling for sessions table (TanStack React Virtual)
  - Web Worker for CSV parsing (>10K trades)
  - Bundle analysis: ensure Recharts/D3 chunks are lazy-loaded
  - Verify: 60fps with 50K sessions, bundle < 500KB gzipped

- [ ] **5.7** Auto-Watch Folder (Chromium only)
  - File System Access API directory picker
  - Poll for new .csv files (or use File System Observer where available)
  - Auto-import new CSVs with user prompt
  - Status indicator: "Watching /path" + pulsing green dot
  - Verify: add CSV to watched folder → app detects and offers import

**Phase 5 exit criteria:**
- [ ] Calendar view works for any date range
- [ ] Tags and notes persist and filter correctly
- [ ] CSV export → re-import is lossless
- [ ] All keyboard shortcuts work
- [ ] First-launch onboarding guides user through import
- [ ] App renders at 60fps with 50K+ sessions
- [ ] Bundle size < 500KB gzipped (excluding fonts)
- [ ] All empty states and error states implemented
- [ ] Cross-browser testing: Chrome, Firefox (no watch-folder), Edge

**Commit:** `feat(phase-5): polish — calendar, tagging, export, shortcuts, performance`

---

## Future Phases (Post-v1.0)

These are planned but NOT part of the current build. They represent the long-term vision from VISION.md.

### Phase 6 — Multi-Timeframe Analysis
- 1m/5m/15m tick data ingestion (if available from Hyperliquid)
- Tick-level PnL reconstruction
- Intra-session price action replay

### Phase 7 — Backtesting Engine
- Strategy definition DSL
- Historical backtesting against imported data
- Monte Carlo simulation
- Walk-forward optimization

### Phase 8 — Real-Time Monitoring
- Hyperliquid WebSocket connection for live trade feed
- Real-time PnL updates
- Live position tracking
- Price alerts

### Phase 9 — Tauri Desktop App
- Package as native desktop app (Windows, macOS, Linux)
- System tray with PnL status
- Global keyboard shortcuts
- Native file system access (no browser API limitations)

### Phase 10 — Strategy Builder
- Visual drag-and-drop rule composition
- Strategy templates (EMA crossover, breakout, mean reversion)
- Backtest integration
- Strategy comparison dashboard

---

## Dependencies Between Phases

```
Phase 1 (Foundation)
    │
    ▼
Phase 2 (Dashboard) ─────┐
    │                     │
    ▼                     │
Phase 3 (Analytics)       │ (Independent — can be parallelized if team size > 1)
    │                     │
    ▼                     │
Phase 4 (AI Coach) ───────┘ (Depends on Phase 2 for session data)
    │
    ▼
Phase 5 (Polish)
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| TanStack Table v8 API changes | Low | Medium | Pin version in package.json. v8 is stable. |
| IndexedDB quota on large datasets | Medium | High | Monitor storage usage. Offer export + prune. Target: support 500K trades. |
| Ollama API changes | Low | Low | Pinned to `/api/generate` which is stable. Have fallback models. |
| Browser compatibility (File System Access API) | High | Medium | Feature-detect. Hide watch-folder on unsupported browsers. |
| Recharts customization limits for HUD theme | Medium | Medium | Use D3 for custom viz where Recharts falls short. |
| Performance with 100K+ sessions | Medium | High | Virtual scrolling, Web Worker, IndexedDB indexing. Test early. |
| Ollama model output quality varies | High | Medium | Prompt templates are specific. Cache good outputs. Allow regeneration. |
| Bundle size creep | Medium | Low | Tree-shake. Lazy load routes. Monitor with vite-bundle-visualizer. |

---

## Testing Gates Per Phase

Before marking any phase as complete:

| Phase | Tests Required |
|---|---|
| 1 | Unit: engine/*, parser. Integration: CSV import pipeline. |
| 2 | Unit: chart data transforms. Integration: dashboard renders with data. E2E: import → dashboard. |
| 3 | Unit: all aggregator functions. Visual: screenshot comparison of charts. |
| 4 | Unit: all 8 detectors (100% coverage). Integration: Ollama connection + generation. |
| 5 | E2E: full user flow. Performance: Lighthouse audit (90+). Bundle: < 500KB gzipped. |
