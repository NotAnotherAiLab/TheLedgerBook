import { create } from 'zustand';
import type {
  TradeRecord,
  TradeSession,
  PortfolioMetrics,
  AssetStats,
  DailyStats,
  AppSettings,
  PatternAlert,
} from '@/types';
import { DEFAULT_SETTINGS, EMPTY_METRICS } from '@/types';
import { parseHyperliquidCSV, getUniqueAssets } from '@/engine/parser';
import { buildSessions } from '@/engine/aggregator';
import {
  computePortfolioMetrics,
  computeAssetStats,
  computeDailyStats,
} from '@/engine/metrics';
import {
  saveTrades,
  saveSessions,
  clearAllData,
  getAllTrades,
  getAllSessions,
} from '@/db/queries';
import type { WorkspaceMetadata } from '@/utils/persistence';
interface TradeStore {
  // Data
  trades: TradeRecord[];
  sessions: TradeSession[];
  metrics: PortfolioMetrics;
  assetStats: Record<string, AssetStats>;
  dailyStats: DailyStats[];

  // UI state
  selectedAssets: string[];
  selectedDay: string | null;
  dateRangeStart: Date | null;
  dateRangeEnd: Date | null;
  isLoading: boolean;
  lastImportedAt: Date | null;
  workspaceMeta: WorkspaceMetadata | null;

  // Settings
  settings: AppSettings;

  // AI / Patterns
  patternAlerts: PatternAlert[];

  // Actions
  importTrades: (file: File) => Promise<void>;
  loadFromDB: () => Promise<void>;
  clearAllData: () => Promise<void>;
  setSelectedAssets: (assets: string[]) => void;
  setSelectedDay: (day: string | null) => void;
  setWorkspaceMeta: (meta: WorkspaceMetadata) => void;
  setDateRange: (start: Date | null, end: Date | null) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;

  // Derived helpers
  getFilteredSessions: (
    asset?: string,
    side?: 'long' | 'short',
    outcome?: 'win' | 'loss',
  ) => TradeSession[];
  getAssetStats: (asset: string) => AssetStats | null;
  getSessionsForDay: (day: string) => TradeSession[];
}

export const useTradeStore = create<TradeStore>((set, get) => ({
  trades: [],
  sessions: [],
  metrics: EMPTY_METRICS,
  assetStats: {},
  dailyStats: [],
  selectedAssets: [],
  selectedDay: null,
  dateRangeStart: null,
  dateRangeEnd: null,
  isLoading: false,
  lastImportedAt: null,
  workspaceMeta: null,
  settings: DEFAULT_SETTINGS,
  patternAlerts: [],

  importTrades: async (file: File) => {
    set({ isLoading: true });
    try {
      // Clear existing data before import to prevent duplication
      await clearAllData();
      set({ trades: [], sessions: [], metrics: computePortfolioMetrics([]), dailyStats: [], assetStats: {}, patternAlerts: [] });

      const trades = await parseHyperliquidCSV(file);
      const sessions = buildSessions(trades);
      const metrics = computePortfolioMetrics(sessions);
      const dailyStats = computeDailyStats(sessions);

      // Per-asset stats
      const assetStats: Record<string, AssetStats> = {};
      const assets = getUniqueAssets(trades);
      for (const asset of assets) {
        const assetSessions = sessions.filter((s) => s.asset === asset);
        assetStats[asset] = computeAssetStats(assetSessions, asset);
      }

      // Apply R-value to sessions
      const rValue = get().settings.rValue;
      for (const s of sessions) {
        s.rMultiple = rValue > 0 ? s.netPnl / rValue : 0;
      }

      await saveTrades(trades);
      await saveSessions(sessions);

      set({
        trades,
        sessions,
        metrics,
        assetStats,
        dailyStats,
        isLoading: false,
        lastImportedAt: new Date(),
      });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  loadFromDB: async () => {
    try {
      const trades = await getAllTrades();
      const sessions = await getAllSessions();
      if (trades.length > 0) {
        const metrics = computePortfolioMetrics(sessions);
        const dailyStats = computeDailyStats(sessions);
        const assetStats: Record<string, AssetStats> = {};
        const assets = getUniqueAssets(trades);
        for (const asset of assets) {
          const assetSessions = sessions.filter((s) => s.asset === asset);
          assetStats[asset] = computeAssetStats(assetSessions, asset);
        }
        // Apply R-value to sessions (same as importTrades)
        const rValue = get().settings.rValue;
        for (const s of sessions) {
          s.rMultiple = rValue > 0 ? s.netPnl / rValue : 0;
        }
        set({ trades, sessions, metrics, assetStats, dailyStats });
      }
    } catch {
      // DB might be empty
    }
  },

  clearAllData: async () => {
    await clearAllData();
    set({
      trades: [],
      sessions: [],
      metrics: EMPTY_METRICS,
      assetStats: {},
      dailyStats: [],
      lastImportedAt: null,
  workspaceMeta: null,
      patternAlerts: [],
      selectedDay: null,
    });
  },

  setSelectedAssets: (assets) => set({ selectedAssets: assets }),
  setSelectedDay: (day) => set({ selectedDay: day }),
  setDateRange: (start, end) => set({ dateRangeStart: start, dateRangeEnd: end }),
  updateSettings: (partial) =>
    set((state) => ({ settings: { ...state.settings, ...partial } })),

  getFilteredSessions: (asset, side, outcome) => {
    const { sessions } = get();
    let filtered = [...sessions];

    if (asset) filtered = filtered.filter((s) => s.asset === asset);
    if (side) filtered = filtered.filter((s) => s.side === side);
    if (outcome === 'win') filtered = filtered.filter((s) => s.netPnl > 0);
    if (outcome === 'loss') filtered = filtered.filter((s) => s.netPnl < 0);

    return filtered;
  },

  setWorkspaceMeta: (meta) => set({ workspaceMeta: meta }),

  getAssetStats: (asset) => {
    return get().assetStats[asset] ?? null;
  },

  getSessionsForDay: (day) => {
    return get().sessions.filter(
      (s) => s.openTime.toISOString().slice(0, 10) === day,
    );
  },
}));
