# DATA_MODEL.md — TheLedgerBook

> Version: 1.0.0 | Owner: TheLedgerBook Team | Last Updated: 2026-06-29

## Overview

This document defines every data structure in TheLedgerBook — from the raw Hyperliquid CSV columns to the derived portfolio metrics. All TypeScript interfaces, IndexedDB schemas, and computation signatures trace back to this document.

## Data Flow

```
Hyperliquid CSV Export (11 columns)
    │
    ▼
engine/parser.ts ──► PapaParse → TradeRecord[]
    │
    ▼
engine/metrics.ts ──► TradeSession[] (session reconstruction)
    │
    ▼
engine/aggregator.ts ──► aggregated views (by day/week/month/asset/side)
    │
    ▼
engine/risk.ts ──► PortfolioMetrics
    │
    ▼
db/schema.ts ──► IndexedDB (Dexie.js persistence)
    │
    ▼
Zustand store ──► React components
```

## Raw CSV Format (Hyperliquid Export)

### CSV Column Mapping

| CSV Column | Internal Field | Type | Notes |
|---|---|---|---|
| `time` | `timestamp` | `Date` | ISO 8601 string, parsed to Date object |
| `coin` | `asset` | `string` | e.g. "BTC", "ETH", "SOL" |
| `side` | `side` | `"buy"` \| `"sell"` | "B" = buy in raw CSV, "S" = sell |
| `px` | `price` | `number` | Execution price in USDC |
| `sz` | `size` | `number` | Position size in contracts |
| `notional` | `notional` | `number` | Derived: `price × size` |
| `fee` | `fee` | `number` | Trading fee in USDC (negative = rebate) |
| `closedPnl` | `closedPnl` | `number` | Realized PnL for closing trades |
| `dir` | `direction` | `TradeDirection` | See enum below |
| `hash` | `txHash` | `string` | On-chain transaction hash |
| `crossed` | `crossed` | `boolean` | Whether trade crossed the order book |
| `startPosition` | `startPosition` | `number` | Position size before this trade |

### TradeDirection Enum

```typescript
enum TradeDirection {
  OpenLong = 'Open Long',
  CloseLong = 'Close Long',
  OpenShort = 'Open Short',
  CloseShort = 'Close Short',
}
```

**Derivation from raw CSV:**
- `dir` field contains the direction string
- If the raw field uses abbreviations, parser normalizes:
  - `"Open Long"` | `"OL"` | `"open_long"` → `TradeDirection.OpenLong`
  - `"Close Long"` | `"CL"` | `"close_long"` → `TradeDirection.CloseLong`
  - `"Open Short"` | `"OS"` | `"open_short"` → `TradeDirection.OpenShort`
  - `"Close Short"` | `"CS"` | `"close_short"` → `TradeDirection.CloseShort`

---

## Core TypeScript Interfaces

### TradeRecord

The canonical representation of a single fill/trade from Hyperliquid.

```typescript
interface TradeRecord {
  // Raw fields from CSV
  id: string;                    // UUID generated on import
  timestamp: Date;               // Trade execution time
  asset: string;                 // Trading pair (e.g. "BTC", "ETH")
  side: 'buy' | 'sell';          // Execution side
  price: number;                 // Execution price (USDC)
  size: number;                  // Position size (contracts)
  notional: number;              // Notional value (price × size)
  fee: number;                   // Trading fee (USDC, negative = rebate)
  closedPnl: number;             // Realized PnL (closing trades only)
  direction: TradeDirection;     // Open/Close × Long/Short
  txHash: string;                // On-chain transaction hash
  crossed: boolean;              // Whether trade crossed the book
  startPosition: number;         // Position size before this trade

  // Derived fields (computed by parser)
  isOpening: boolean;            // direction is OpenLong or OpenShort
  isClosing: boolean;            // direction is CloseLong or CloseShort
  isLong: boolean;               // direction is OpenLong or CloseLong
  isShort: boolean;              // direction is OpenShort or CloseShort
  netPnl: number;                // closedPnl - fee (meaningful for closing trades)
}
```

### TradeSession

A reconstructed trading session — from first open to final close for a single position.

```typescript
interface TradeSession {
  sessionId: string;             // UUID generated on session reconstruction
  asset: string;                 // Trading pair
  side: 'long' | 'short';        // Position direction

  // Timing
  openTime: Date;                // Timestamp of first opening trade
  closeTime: Date | null;        // Timestamp of last closing trade (null if still open)

  // Pricing
  openPrice: number;             // Volume-weighted average entry price
  closePrice: number;            // Volume-weighted average exit price

  // Sizing
  size: number;                  // Maximum position size reached
  totalNotional: number;         // Sum of all trade notionals

  // Financials
  grossPnl: number;              // Sum of closedPnl
  totalFees: number;             // Sum of all fees (opening + closing)
  netPnl: number;                // grossPnl - totalFees

  // Temporal
  duration: number;              // Session duration in milliseconds

  // Risk metrics
  rMultiple: number;             // netPnl / (R_value × size), configurable R_value
  maxFavorableExcursion: number; // Best unrealized PnL during session
  maxAdverseExcursion: number;   // Worst unrealized PnL during session

  // Constituent trades
  trades: TradeRecord[];         // All trades in this session, chronological
}
```

**Session reconstruction rules:**
1. Sort all trades by `timestamp`
2. Group by `asset` + `direction`
3. An OpenLong followed by CloseLong = one session
4. An OpenShort followed by CloseShort = one session
5. Multiple opens before a close = scale-in session (accumulate openPrice as VWAP)
6. Multiple closes after opens = scale-out session (accumulate closePrice as VWAP)
7. If last direction is Open (no Close yet), session is `closeTime: null` (open position)

### PortfolioMetrics

The master statistics object for the entire portfolio.

```typescript
interface PortfolioMetrics {
  // Aggregate PnL
  totalNetPnl: number;
  totalGrossPnl: number;
  totalFees: number;

  // Session stats
  totalSessions: number;
  winningSessions: number;
  losingSessions: number;
  winRate: number;               // winningSessions / totalSessions (0-1)

  // Profitability ratios
  profitFactor: number;          // grossProfit / grossLoss
  avgWin: number;                // Average net PnL of winning sessions
  avgLoss: number;               // Average net PnL of losing sessions
  avgWinLossRatio: number;       // avgWin / |avgLoss|
  expectancy: number;            // (winRate × avgWin) - ((1-winRate) × |avgLoss|)

  // Risk metrics
  maxDrawdown: number;           // Maximum peak-to-trough drawdown (USDC)
  maxDrawdownPct: number;        // Maximum drawdown as percentage
  sharpeRatio: number;           // Annualized Sharpe (assuming 365 trading days)
  sortinoRatio: number;          // Annualized Sortino (downside deviation only)
  calmarRatio: number;           // Annualized return / maxDrawdown
  kellyPercentage: number;       // Optimal Kelly fraction (0-1)

  // Streaks
  longestWinStreak: number;      // Maximum consecutive winning sessions
  longestLossStreak: number;     // Maximum consecutive losing sessions
  currentStreak: number;         // Current consecutive streak count
  currentStreakType: 'win' | 'loss' | 'none';

  // Time series
  equityCurve: { date: string; value: number }[];       // Daily cumulative net PnL
  runningDrawdown: { date: string; value: number }[];   // Daily running drawdown
  dailyPnL: { date: string; value: number }[];          // Daily net PnL

  // Per-asset breakdown (indexed by asset string)
  assetBreakdown: Record<string, AssetMetrics>;
}

interface AssetMetrics {
  asset: string;
  totalSessions: number;
  winRate: number;
  totalNetPnl: number;
  avgNetPnl: number;
  profitFactor: number;
  longSessions: number;
  shortSessions: number;
  longWR: number;
  shortWR: number;
  totalFees: number;
}
```

---

## Aggregated Views

### DailyStats

```typescript
interface DailyStats {
  date: string;                  // YYYY-MM-DD
  netPnl: number;
  grossPnl: number;
  fees: number;
  sessionCount: number;
  winCount: number;
  lossCount: number;
  winRate: number;
  topAsset: string;
  worstAsset: string;
  bestSession: number;           // Best single session PnL
  worstSession: number;          // Worst single session PnL
}
```

### TimeOfDayMatrix

```typescript
interface TimeOfDayCell {
  hour: number;                  // 0-23
  dayOfWeek: number;             // 0 (Sunday) - 6 (Saturday)
  sessionCount: number;
  netPnl: number;
  winRate: number;
  avgPnl: number;
}

// Full matrix: 24 hours × 7 days
type TimeOfDayMatrix = TimeOfDayCell[][];
```

### PatternDetectionResult

```typescript
interface PatternDetectionResult {
  name: string;                  // Detector name
  severity: 'critical' | 'warning' | 'info';
  description: string;           // Human-readable finding
  affectedSessionIds: string[];  // Sessions matching this pattern
  estimatedMonthlyCost: number;  // Estimated USDC cost per month
  confidence: number;            // 0-1 confidence score
}
```

---

## IndexedDB Schema (Dexie.js)

```typescript
// db/schema.ts

interface TheLedgerBookDB {
  trades: TradeRecord;           // Primary key: id (string)
  sessions: TradeSession;        // Primary key: sessionId (string)
  dailyStats: DailyStats;       // Primary key: date (string)
  settings: Settings;           // Primary key: key (string)
  tags: SessionTag;             // Primary key: id (string)
  notes: SessionNote;           // Primary key: sessionId (string), one-to-one with sessions
  aiCommentary: AICommentary;   // Primary key: sessionId (string), one-to-one with sessions
}

interface Settings {
  key: string;                   // Settings key (e.g. "ollamaEndpoint")
  value: string;                 // JSON-encoded value
}

interface SessionTag {
  id: string;                    // UUID
  sessionId: string;             // FK → sessions.sessionId
  tag: string;                   // Tag text
}

interface SessionNote {
  sessionId: string;             // FK → sessions.sessionId
  markdown: string;              // User's notes in markdown
  updatedAt: Date;
}

interface AICommentary {
  sessionId: string;             // FK → sessions.sessionId
  commentary: string;            // AI-generated commentary
  model: string;                 // Which model generated it
  generatedAt: Date;
}
```

### IndexedDB Indexes

For query performance:

| Table | Index | Purpose |
|---|---|---|
| `trades` | `[asset+timestamp]` | Filter by asset, sort by time |
| `trades` | `[direction+timestamp]` | Filter by trade direction |
| `trades` | `timestamp` | Time-range queries |
| `sessions` | `[asset+openTime]` | Per-asset session lookup |
| `sessions` | `openTime` | Date-range queries |
| `sessions` | `netPnl` | PnL range queries |
| `trades` | `sessionId` | Link trades to sessions |

---

## Computation Signatures

All metrics computed in `src/engine/`. No business logic in components.

### parser.ts

```typescript
function parseHyperliquidCSV(csvString: string): TradeRecord[]
function generateTradeId(trade: Omit<TradeRecord, 'id'>): string
function normalizeSide(raw: string): 'buy' | 'sell'
function normalizeDirection(raw: string): TradeDirection
function computeDerivedFields(records: TradeRecord[]): TradeRecord[]
function validateTradeRecord(record: TradeRecord): boolean
```

### metrics.ts

```typescript
function reconstructSessions(trades: TradeRecord[]): TradeSession[]
function computeSessionPnL(session: TradeSession): number
function computeVWAP(trades: TradeRecord[]): number
function computeMFE_MAE(session: TradeSession, allTrades: TradeRecord[]): { mfe: number; mae: number }
function computeRMultiple(netPnl: number, size: number, rValue: number): number
function computePortfolioMetrics(sessions: TradeSession[]): PortfolioMetrics
```

### aggregator.ts

```typescript
function aggregateByDay(sessions: TradeSession[]): DailyStats[]
function aggregateByWeek(sessions: TradeSession[]): WeeklyStats[]
function aggregateByMonth(sessions: TradeSession[]): MonthlyStats[]
function aggregateByAsset(sessions: TradeSession[]): Record<string, AssetMetrics>
function aggregateBySide(sessions: TradeSession[]): { long: SideStats; short: SideStats }
function computeTimeOfDayMatrix(sessions: TradeSession[]): TimeOfDayMatrix
function computeHoldTimeVsPnL(sessions: TradeSession[]): { holdTime: number; pnl: number }[]
function computeWinLossDistribution(sessions: TradeSession[]): number[]
```

### risk.ts

```typescript
function computeEquityCurve(dailyStats: DailyStats[]): { date: string; value: number }[]
function computeRunningDrawdown(dailyStats: DailyStats[]): { date: string; value: number }[]
function computeSharpeRatio(dailyPnl: number[]): number
function computeSortinoRatio(dailyPnl: number[]): number
function computeCalmarRatio(annualReturn: number, maxDrawdown: number): number
function computeKellyPercentage(winRate: number, avgWin: number, avgLoss: number): number
function computeProfitFactor(grossProfit: number, grossLoss: number): number
function computeMaxDrawdown(equityCurve: { value: number }[]): { maxDD: number; maxDDPct: number }
```

---

## Data Validation Rules

### CSV Import Validation

1. **Required columns:** `time`, `coin`, `side`, `px`, `sz`, `dir` must be present
2. **Type checks:** `px` and `sz` must parse as finite numbers
3. **Direction validity:** `dir` must map to one of the four TradeDirection values
4. **Side validity:** `side` must be 'B', 'S', 'buy', or 'sell'
5. **Date validity:** `time` must parse as a valid ISO 8601 date
6. **Duplicates:** Same `hash` + timestamp = duplicate, skip
7. **Sanity:** `notional ≈ px × sz` (±1% tolerance)

### Session Validation

1. Open and Close must alternate within an asset
2. Session must have at least one opening trade
3. Short session: first open is OpenShort, last close is CloseShort
4. Long session: first open is OpenLong, last close is CloseLong
5. openTime ≤ closeTime
6. size > 0

### Edge Cases Handled

- **Zero-fee trades:** Fee = 0 is valid (rebate periods)
- **Negative fee:** Fee < 0 is a rebate, accounted correctly
- **Zero-size trades:** Excluded from metrics but preserved in raw data
- **Multiple assets in same CSV:** Normal operation
- **Gaps in timestamps:** Treated as separate sessions if > 24 hours
- **Missing optional columns:** `hash`, `crossed`, `startPosition` may be empty
- **Out-of-order trades:** Sorted by timestamp on import
- **24-hour session cap:** Trades > 24h apart always start a new session
