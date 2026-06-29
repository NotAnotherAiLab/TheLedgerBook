# FEATURES.md — TheLedgerBook

> Version: 1.0.0 | Owner: TheLedgerBook Team | Last Updated: 2026-06-29

## Overview

Complete feature specification for TheLedgerBook. Each feature includes UX notes, component mapping, data dependencies, and empty/error states.

---

## 1. Dashboard (Home)

The landing page after CSV import. Shows portfolio-level overview with quick-glance KPIs.

### 1.1 Portfolio KPI Strip

**UI:** Horizontal strip of 6 animated KPI cards at top of dashboard.

| KPI | Format | Animation |
|---|---|---|
| Net PnL | `$1,234.56` (green/red) | Count-up from 0, 800ms ease-out |
| Win Rate | `42.5%` | Count-up, 800ms ease-out |
| Profit Factor | `1.85` | Count-up to 2 decimals |
| Max Drawdown | `-$456.78 (12.3%)` | Count-up |
| Total Sessions | `1,247` | Count-up (integer, no decimal) |
| Total Fees | `$234.56` | Count-up |

**Empty state:** Dashes ("--") for all KPIs when no data loaded.
**Error state:** Dashes + subtle "Import CSV to see metrics" tooltip.
**Data source:** `PortfolioMetrics` from Zustand store.

### 1.2 Equity Curve Chart

**UI:** Recharts `AreaChart` showing cumulative net PnL over time.

- X-axis: Date (formatted as "Mon DD" or "MMM YYYY" depending on range)
- Y-axis: USDC value with `$` prefix
- Toggle button: "Net" (default) | "Gross" — switches between net and gross PnL
- Tooltip on hover: Exact date + PnL value
- Green fill above zero, red fill below zero

**Empty state:** Empty chart area with "Import CSV to see equity curve" text.
**Data source:** `PortfolioMetrics.equityCurve`

### 1.3 Daily PnL Heatmap Calendar

**UI:** GitHub contribution-style grid (7 rows × N columns for weeks).

- Each cell = one day
- Color intensity mapped to PnL: red (loss) → gray (zero) → green (profit)
- Hover tooltip: "Jun 29: +$42.30 (3 sessions)"
- Month labels on left
- Click a day → navigate to Calendar View for that day
- Configurable date range via Settings

**Color scale:**
- Deep red: ≤ -$100
- Red: -$99 to -$10
- Light red: -$9 to $0
- Light gray: $0
- Light green: $1 to $50
- Green: $51 to $200
- Deep green: > $200

**Empty state:** Full gray grid with "No trade data yet" subtitle.
**Data source:** `PortfolioMetrics.dailyPnL`

### 1.4 Top/Bottom 5 Assets

**UI:** Two horizontal bar charts, side by side.

- Left: Top 5 assets by net PnL (green bars)
- Right: Bottom 5 assets by net PnL (red bars)
- Bar label: Asset name
- Bar value: `$X,XXX.XX`
- Click a bar → navigate to Asset Breakdown for that asset

**Empty state:** "No asset data yet" placeholder in each panel.
**Data source:** `PortfolioMetrics.assetBreakdown`

### 1.5 Drawdown Chart

**UI:** Recharts `AreaChart` showing running drawdown over time.

- Y-axis inverted (0 at top, negative values below)
- Red fill only (drawdowns are always negative or zero)
- Hover tooltip: "Jun 29: -$234.56 (12.3%)"

**Empty state:** Empty chart as above.
**Data source:** `PortfolioMetrics.runningDrawdown`

### 1.6 Session Distribution Histogram

**UI:** Recharts `BarChart` showing distribution of session net PnL.

- X-axis: PnL buckets (e.g., "-$50 to -$40", "-$40 to -$30", ..., "$40 to $50")
- Y-axis: Count of sessions
- Green bars = positive PnL buckets, red bars = negative
- Overlay: vertical line at $0

**Bucket sizing:** Auto-calculated based on data range, targeting 20-30 buckets.

**Empty state:** Empty chart placeholder.
**Data source:** Computed from `TradeSession[].netPnl`

### 1.7 Recent Sessions Feed

**UI:** Vertical list of last 10 closed sessions.

Each row shows:
- Asset (badge) + Direction (LONG/SHORT badge)
- Net PnL (green/red, monospace)
- Duration (e.g., "2h 15m")
- Timestamp (relative: "2 hours ago")

Click row → expand session detail inline or navigate to Trade Journal.

**Empty state:** "No sessions yet" centered text.
**Paginated:** Scroll to load older sessions (virtual list for >500).

---

## 2. Performance Analytics

Deep-dive analytics page with multiple visualization panels.

### 2.1 Time-of-Day Matrix

**UI:** 24×7 heatmap grid (rows = hours 0-23, columns = days Sun-Sat).

- Cell color: green (profitable) / red (unprofitable) by avg PnL
- Cell text: avg PnL or win rate (toggleable)
- Hover: "Mon 14:00 — Avg +$12.50, 62% WR, 45 sessions"
- Column/row totals on edges

**Empty state:** Full gray grid with "Not enough data for time-of-day analysis" subtitle.
**Data source:** `aggregateByTimeOfDay()`

### 2.2 Streak Analysis

**UI:** Timeline visualization.

- Horizontal bar chart showing streaks over time
- Green bar = winning streak, height = streak length
- Red bar = losing streak, height = streak length
- Hover: "Apr 12-18: 7-win streak, +$890 net"
- Summary cards above: longest win streak, longest loss streak, current streak

**Data source:** Computed from `TradeSession[]` chronological

### 2.3 Hold Time vs PnL Scatter Plot

**UI:** Recharts `ScatterChart`.

- X-axis: Hold duration (logarithmic scale: seconds → hours → days)
- Y-axis: Net PnL
- Each dot = one session, colored by asset
- Hover: Asset, PnL, duration, entry/exit prices
- Trend line (optional, toggleable)

**Data source:** `TradeSession[]` mapped to `{ holdTime, pnl, asset }`

### 2.4 Win/Loss Distribution (Box Plots)

**UI:** Custom SVG box plots, one per asset.

- Box = IQR (25th-75th percentile)
- Whiskers = 1.5× IQR
- Individual dots = outliers
- Green fill for profitable, red for unprofitable
- Sort assets by median PnL

**Data source:** Per-asset `TradeSession[].netPnl` arrays

### 2.5 Profit Factor by Asset

**UI:** Horizontal bar chart.

- Bar = profit factor per asset
- Reference line at 1.0 (breakeven)
- Color: green (PF > 1.0), red (PF &lt; 1.0)
- Label: Asset name + PF value

**Data source:** `assetBreakdown[].profitFactor`

### 2.6 Long vs Short Performance

**UI:** Side-by-side grouped bar chart per asset.

- Left bar = Long PnL, Right bar = Short PnL
- Green/red per bar
- Below bars: WR% for long, WR% for short
- Table below chart with exact numbers

**Data source:** `assetBreakdown[].longWR`, `shortWR`, per-direction PnL

### 2.7 Fee Analysis

**UI:** Multi-panel section.

- **Fee Drag Gauge:** Total fees / Gross PnL as percentage, semi-circular gauge
  - Green: &lt;5%, Yellow: 5-15%, Red: >15%
- **Fee Over Time:** Line chart of cumulative fees
- **Rebate Tracking:** Moving average of daily fees (to see if you're trending toward rebates)
- **Fee/PnL per Asset:** Scatter plot: x = fees, y = net PnL

**Data source:** `PortfolioMetrics.totalFees`, per-day fee totals

---

## 3. Asset Breakdown

Deep dive into individual asset performance.

### 3.1 Asset Selector

**UI:** Multi-select chip list.

- All traded assets shown as clickable chips
- Click to toggle selection (multi-select supported)
- "Select All" / "Deselect All" buttons
- Search/filter by typing asset name
- Sort chips by: PnL (default), session count, win rate

**Selected state:** Chips have accent border + subtle glow.

### 3.2 Per-Asset Deep Dive

When one asset is selected, shows a full-page breakdown:

- **Header:** Asset name, total net PnL, session count, win rate
- **Equity curve for asset:** Cumulative PnL over time (just this asset)
- **Session table:** All sessions for this asset (filterable)
- **Long/Short split:** Donut chart + metrics table
- **Session duration histogram:** Distribution of hold times
- **Time-of-day heatmap** (single asset)
- **Consecutive analysis:** Win/loss streak analysis for this asset

### 3.3 Asset Correlation

**UI:** N×N heatmap matrix where N = number of traded assets.

- Cell color: Correlation coefficient (blue = positive, red = negative)
- Cell text: Correlation value (-1.0 to 1.0)
- Diagonal: 1.0 (self-correlation, dark)
- Hover: "BTC vs ETH: 0.72 (strong positive correlation)"
- Only assets with ≥10 sessions shown (filter out noise)

**Computation:** Pearson correlation on daily PnL vectors per asset.

---

## 4. Trade Journal

The core data table — all sessions, all details.

### 4.1 Sessions Table (TanStack Table v8)

**Columns (default order):**

| Column | Content | Format | Sortable | Filterable |
|---|---|---|---|---|
| Asset | Asset name badge | Chip | Yes | Multi-select |
| Direction | LONG / SHORT badge | Badge (green/red) | Yes | Select |
| Open Time | Session open timestamp | "Jun 29, 14:30" | Yes | Date range |
| Close Time | Session close timestamp | "Jun 29, 16:45" | Yes | Date range |
| Duration | Hold duration | "2h 15m" | Yes | Range |
| Size | Position size | "1.5 BTC" | Yes | Range |
| Entry Avg | VWAP entry | "$42,350.00" | Yes | — |
| Exit Avg | VWAP exit | "$42,890.00" | Yes | — |
| Gross PnL | Raw PnL | "$540.00" (green/red) | Yes | Range |
| Fees | Total fees | "$12.30" | Yes | Range |
| Net PnL | Gross - Fees | "$527.70" (green/red) | Yes | Range |
| R-Multiple | Net PnL ÷ Risk | "+2.1R" (green/red) | Yes | Range |
| AI | AI commentary icon | ✦ (pulsing if generated) | No | — |

**Row behavior:**
- Click row → expand inline to show individual fills (TradeRecord table)
- Green background tint (8% opacity) for profitable sessions
- Red background tint (8% opacity) for losing sessions
- Hover: brighter border, subtle glow

**Row expansion (fills view):**
Shows compact table of all trades within the session:
- Time, Side, Price, Size, Fee, PnL, Direction

**Filters:**
- Global search bar (filters across all text columns)
- Per-column filters as listed above
- Quick filter chips: "Winners only", "Losers only", "Last 7 days", "Last 30 days"
- Active filter count badge

**Pagination:**
- 50 rows per page default (configurable: 25/50/100/All)
- Virtual scrolling for "All" view

**Empty state:** "Import CSV to see your trade journal" with animated CSV icon.

### 4.2 Session Tagging & Notes

- **Tags:** Freeform text tags per session (e.g., "FOMO", "plan", "tilt")
  - Add via inline input or bulk-tag selected sessions
  - Filter sessions by tag
- **Notes:** Markdown notes per session
  - Expand session row → notes field
  - Supports basic markdown: bold, italic, lists, links
  - Auto-save on blur (debounced 500ms)

### 4.3 Raw Trades Table

Full-fidelity view of all raw CSV rows.

- Same columns as CSV: time, coin, side, px, sz, notional, fee, closedPnl, dir, hash, crossed, startPosition
- No derived fields, no grouping — raw data only
- Full-text search across all columns
- Export selected rows to CSV

---

## 5. AI Coach (Ollama-Powered)

All AI features powered by local Ollama. Fully optional — app works 100% without it.

### 5.1 Session Commentary

**UI:** AI commentary column in Sessions Table (lazy-loaded).

- Click "Generate" button per session row → Ollama call → inline commentary
- Commentary appears in expanded row, styled with AI accent (electric violet border)
- Cached in IndexedDB — regenerate on demand
- Bulk generate: "Generate All" button for visible/filtered sessions
- Loading state: shimmer text placeholder
- Error state: "Ollama not connected — check Settings" (non-blocking)

### 5.2 Daily Summary

**UI:** Dedicated panel or page section.

- Trigger: Click "Generate Daily Summary" on a date
- Input: Date + all sessions from that day
- Output: 2-paragraph summary (objective performance + actionable improvement)
- Auto-stored in IndexedDB per date
- Historical: browse past summaries by date

### 5.3 Pattern Detector

**UI:** Cards grid on AI Coach page.

8 heuristic detectors run client-side (no LLM required). Each card shows:

- Detector name + severity badge (critical/warning/info)
- Description with specific numbers
- Affected session count
- Estimated monthly cost
- "View sessions" button → filters session table to affected sessions

**LLM enhancement:** Optional "AI Analysis" button per card sends detector results to Ollama for deeper pattern analysis.

#### 8 Detectors (Client-Side)

| # | Detector | Logic | Threshold |
|---|---|---|---|
| 1 | **Revenge Trade** | New session opened within 5 min of loss | Loss > 1.5× avg loss |
| 2 | **Overtrading** | Day with >150% avg session count | — |
| 3 | **Late-Day Fade** | WR after 15:00 vs morning WR | WR drop > 20% |
| 4 | **Size Creep** | Increasing notional after consecutive losses | Consecutive ≥ 3 |
| 5 | **Early Exit** | MFE/PnL ratio > 2.0 | MFE/PnL > 2.0 |
| 6 | **Winner Cutting** | Avg win < avg loss in magnitude | |avgWin| < |avgLoss| |
| 7 | **Asset Bias** | L/S WR divergence > 20% for single asset | |longWR - shortWR| > 0.20 |
| 8 | **Fee Drag** | Total fees / gross PnL ratio > 15% | Fee ratio > 0.15 |

### 5.4 AI Chat

**UI:** Chat interface at bottom-right (collapsible panel).

- Natural language Q&A over your trade data
- Context: all session data, metrics, and patterns injected into prompt
- Example queries:
  - "What's my best day of the week?"
  - "Which asset do I hold too long?"
  - "Show me my worst 5 sessions and why they failed"
  - "Do I trade better in the morning or afternoon?"
  - "What's my win rate after 2 consecutive losses?"
- Chat history persisted in IndexedDB
- Loading: AI accent shimmer
- Error: "Ollama not connected" state

---

## 6. Calendar View

### 6.1 Monthly Calendar

**UI:** Traditional month grid (7 columns × 5-6 rows).

- Each day cell shows:
  - Day number (top-left)
  - Net PnL badge (colored chip)
  - Session count (small text)
- Color coding: green (profitable day) / red (losing day) / gray (no trades)
- Navigation: ← → arrows for month, click month/year for quick jump
- "Today" button to jump to current month

### 6.2 Day Detail Drawer

**UI:** Slide-in panel from right side.

Clicking a day opens drawer showing:
- Date header with net PnL, session count
- Timeline: horizontal bar chart of sessions across the day (hourly buckets)
- Hourly waterfall: PnL contribution per hour
- Session list: compact version of sessions table for that day
- AI Summary button: generate daily summary for this day

### 6.3 Weekly Summary

**UI:** Panel above calendar, updated when a week is selected.

- Mon-Sun date range
- Total net PnL, session count, win rate
- Best/worst day
- Asset breakdown for the week
- Weekly PnL bar chart vs previous weeks

---

## 7. Settings

### 7.1 CSV Import

**Primary method — Drag and Drop:**
- Large drop zone with dashed border, animated CSV icon
- Drag .csv file → border highlights → drop → instant parse + import
- Progress: "Parsing 12,847 trades..." → "Reconstructing sessions..." → "Computing metrics..." → "Ready!"
- Error states:
  - Invalid file type: "Please drop a .csv file"
  - Parse error: "Could not parse CSV — check format" with error details
  - Duplicate import: "This data appears to already be imported. Replace existing data?" (confirm dialog)

**Alternative method — File picker:**
- Click drop zone → native file picker → same flow as drag-and-drop

**Alternative method — Paste:**
- Text area for pasting raw CSV content
- "Import" button → same parse flow

### 7.2 Auto-Watch Folder

**UI:** Folder picker button + status indicator.

- Click "Select Watch Folder" → File System Access API directory picker
- TheLedgerBook watches for new .csv files in this directory
- When new CSV appears: auto-parse and import (or prompt user: "New CSV detected. Import?")
- Status: "Watching /home/user/trades" with green pulsing dot
- Limitations: Only works in Chromium-based browsers with File System Access API

### 7.3 Ollama Configuration

- **Endpoint URL:** Text input, default `http://localhost:11434`
- **Model:** Text input, default `llama3`
- **Test Connection button:** Sends test request to Ollama → "Connected (llama3, 8B parameters)" or "Connection failed: ..."
- **Status indicator:** Green dot = connected, red dot = disconnected, pulsing = testing
- **Temperature:** Slider 0.0-2.0, default 0.7 (affects AI commentary creativity)

### 7.4 R-Value Configuration

- **R-value (USDC):** Number input, default 10.00
- Explanation: "1R represents your standard risk per trade. Used to calculate R-multiples."
- Affects: R-multiple column in sessions table, risk metrics

### 7.5 Global Date Range

- **Date range filter:** Two date pickers (From / To)
- Applies globally across all pages and charts
- "Clear" button to remove filter
- Persisted in IndexedDB

### 7.6 UI Preferences

- **Glow intensity:** Slider 0-100 (CSS variable `--glow-intensity` multiplier on all glow effects)
  - 0: No glow (flat, performance-optimized)
  - 50: Default
  - 100: Maximum glow (cinematic, GPU-intensive)

### 7.7 Data Management

- **Reset all data:** Red button with confirmation dialog "This will delete all imported data and settings. This cannot be undone."
- **Export data:** Export all sessions as CSV (for backup or external analysis)
- **Storage usage:** "IndexedDB: 4.2 MB used of available storage"

---

## 8. Global UI Patterns

### 8.1 Navigation

- **Sidebar:** 220px (collapsible to 64px)
  - Logo: "TLB" monogram (SVG circuit-board style)
  - Nav items: Dashboard, Analytics, Assets, Journal, AI Coach, Calendar, Settings
  - Active item: accent left border + subtle glow
  - Bottom: Ollama status indicator (pulsing dot + "Connected"/"Offline")

### 8.2 Empty States

Every data-dependent component shows an empty state, never a broken UI:

```
┌──────────────────────────────────┐
│                                  │
│         [relevant icon]          │
│                                  │
│    "Import CSV to see [X]"       │
│                                  │
│  [Import CSV] button (if on      │
│   Settings page, links there)    │
│                                  │
└──────────────────────────────────┘
```

### 8.3 Loading States

- **Skeletons:** Dark shimmer (no white flash) matching component shape
- **Progress:** For long operations (>500ms), show progress indicator
- **Optimistic:** Where possible, show stale data while refreshing

### 8.4 Error States

- Inline errors: red text below offending input
- Global errors: toast notification (top-right, auto-dismiss 5s)
- Fatal errors: full-page error with "Reload" button
- Never show a white screen or unhandled exception

---

## Feature Priority Matrix

| Feature | Phase | Complexity | Dependencies |
|---|---|---|---|
| CSV Import | 1 | Medium | PapaParse, Dexie.js |
| Parser + Metrics Engine | 1 | High | None (pure TS) |
| KPI Strip | 2 | Low | PortfolioMetrics |
| Equity Curve | 2 | Medium | Recharts |
| Sessions Table | 2 | High | TanStack Table |
| Asset Breakdown | 2 | Medium | PortfolioMetrics |
| Heatmap Calendar | 2 | High | Custom SVG/Canvas |
| Time-of-Day Matrix | 3 | Medium | Aggregator |
| Hold Time Scatter | 3 | Low | Recharts |
| Streak Analysis | 3 | Medium | Custom timeline |
| Fee Analysis | 3 | Medium | Gauge + chart |
| Pattern Detectors | 4 | Medium | Heuristic engine |
| Session Commentary | 4 | Medium | Ollama client |
| Daily Summary | 4 | Low | Ollama client |
| AI Chat | 4 | High | Ollama + context builder |
| Calendar View | 5 | High | Custom calendar grid |
| Session Tagging | 5 | Low | IndexedDB |
| Auto-Watch Folder | 5 | Medium | File System Access API |
| CSV Export | 5 | Low | PapaParse (unparse) |
