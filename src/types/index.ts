// ─── TheLedgerBook Type Definitions ───
// Source of truth: docs/DATA_MODEL.md

// ─── Trade Direction ───

export type TradeDirection =
  | 'Open Long'
  | 'Close Long'
  | 'Open Short'
  | 'Close Short';

// ─── Raw Trade Record ───

export interface TradeRecord {
  id: string;
  timestamp: Date;
  asset: string;
  side: 'buy' | 'sell';
  price: number;
  size: number;
  notional: number;
  fee: number;
  closedPnl: number;
  direction: TradeDirection;
  txHash: string;
  crossed: boolean;
  startPosition: number;

  // Derived fields
  isOpening: boolean;
  isClosing: boolean;
  isLong: boolean;
  isShort: boolean;
  netPnl: number;
  /** True for raw Buy/Sell fills — execution detail already captured by position-format Open/Close trades */
  isRawFill: boolean;
}

// ─── Reconstructed Trade Session ───

export interface TradeSession {
  sessionId: string;
  asset: string;
  side: 'long' | 'short';

  openTime: Date;
  closeTime: Date | null;

  openPrice: number;
  closePrice: number;
  size: number;
  totalNotional: number;

  grossPnl: number;
  totalFees: number;
  netPnl: number;

  duration: number;
  rMultiple: number;
  maxFavorableExcursion: number;
  maxAdverseExcursion: number;

  trades: TradeRecord[];
}

// ─── Per-Asset Aggregate ───

export interface AssetStats {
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

// ─── Daily Performance ───

export interface DailyStats {
  date: string;
  netPnl: number;
  grossPnl: number;
  fees: number;
  sessionCount: number;
  winCount: number;
  lossCount: number;
  winRate: number;
  topAsset: string;
  worstAsset: string;
  bestSession: number;
  worstSession: number;
}

// ─── Portfolio-Level Metrics ───

export interface PortfolioMetrics {
  totalNetPnl: number;
  totalGrossPnl: number;
  totalFees: number;
  totalSessions: number;
  winningSessions: number;
  losingSessions: number;
  winRate: number;
  profitFactor: number;
  avgWin: number;
  avgLoss: number;
  avgWinLossRatio: number;
  expectancy: number;
  maxDrawdown: number;
  maxDrawdownPct: number;
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  kellyPercentage: number;
  longestWinStreak: number;
  longestLossStreak: number;
  currentStreak: number;
  currentStreakType: 'win' | 'loss' | 'none';
  equityCurve: { date: string; value: number }[];
  runningDrawdown: { date: string; value: number }[];
  dailyPnL: { date: string; value: number }[];
  assetBreakdown: Record<string, AssetStats>;
}

// ─── Pattern Detection / AI ───

export interface PatternAlert {
  id: string;
  name: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
  affectedSessionIds: string[];
  estimatedMonthlyCost: number;
}

// ─── Ollama Configuration ───

export interface OllamaConfig {
  endpoint: string;
  model: string;
  isConnected: boolean;
}

// ─── Application Settings ───

export interface AppSettings {
  rValue: number;
  dateRangeStart: Date | null;
  dateRangeEnd: Date | null;
  glowIntensity: number;
  ollamaConfig: OllamaConfig;
  watchedFolderPath: string | null;
}

// ─── Session Annotations ───

export interface SessionAnnotation {
  sessionId: string;
  tags: string[];
  notes: string;
  updatedAt: string;
}

// ─── Default settings ───

export const DEFAULT_SETTINGS: AppSettings = {
  rValue: 100,
  dateRangeStart: null,
  dateRangeEnd: null,
  glowIntensity: 1,
  ollamaConfig: {
    endpoint: 'http://localhost:11434',
    model: 'llama3',
    isConnected: false,
  },
  watchedFolderPath: null,
};

// ─── Empty portfolio metrics ───

export const EMPTY_METRICS: PortfolioMetrics = {
  totalNetPnl: 0,
  totalGrossPnl: 0,
  totalFees: 0,
  totalSessions: 0,
  winningSessions: 0,
  losingSessions: 0,
  winRate: 0,
  profitFactor: 0,
  avgWin: 0,
  avgLoss: 0,
  avgWinLossRatio: 0,
  expectancy: 0,
  maxDrawdown: 0,
  maxDrawdownPct: 0,
  sharpeRatio: 0,
  sortinoRatio: 0,
  calmarRatio: 0,
  kellyPercentage: 0,
  longestWinStreak: 0,
  longestLossStreak: 0,
  currentStreak: 0,
  currentStreakType: 'none',
  equityCurve: [],
  runningDrawdown: [],
  dailyPnL: [],
  assetBreakdown: {},
};
