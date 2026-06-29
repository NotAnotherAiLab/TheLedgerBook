import { create } from 'zustand';
import type {
  TradeRecord,
  TradeSession,
  PortfolioMetrics,
  AssetStats,
  AppSettings,
  PatternAlert,
} from '@/types';
import { DEFAULT_SETTINGS, EMPTY_METRICS } from '@/types';
import { parseHyperliquidCSV, getUniqueAssets } from '@/engine/parser';
import { buildSessions } from '@/engine/aggregator';
import { computePortfolioMetrics, computeAssetStats } from '@/engine/metrics';
import { saveTrades, saveSessions, clearAllData, getAllTrades, getAllSessions } from '@/db/queries';

interface TradeStore {
  // Data
  trades: TradeRecord[];
  sessions: TradeSession[];
  metrics: PortfolioMetrics;
  assetStats: Record<string, AssetStats>;

  // UI state
  selectedAssets: string[];
  dateRangeStart: Date | null;
  dateRangeEnd: Date | null;
  isLoading: boolean;
  lastImportedAt: Date | null;

  // Settings
  settings: AppSettings;

  // AI / Patterns
  patternAlerts: PatternAlert[];

  // Actions
  importTrades: (file: File) => Promise<void>;
  loadFromDB: () => Promise<void>;
  clearAllData: () => Promise<void>;
  setSelectedAssets: (assets: string[]) => void;
  setDateRange: (start: Date | null, end: Date | null) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
}

export const useTradeStore = create<TradeStore>((set, get) => ({
  trades: [],
  sessions: [],
  metrics: EMPTY_METRICS,
  assetStats: {},
  selectedAssets: [],
  dateRangeStart: null,
  dateRangeEnd: null,
  isLoading: false,
  lastImportedAt: null,
  settings: DEFAULT_SETTINGS,
  patternAlerts: [],

  importTrades: async (file: File) => {
    set({ isLoading: true });
    try {
      const trades = await parseHyperliquidCSV(file);
      const sessions = buildSessions(trades);
      const metrics = computePortfolioMetrics(sessions);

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

      // Persist to IndexedDB
      await saveTrades(trades);
      await saveSessions(sessions);

      set({
        trades,
        sessions,
        metrics,
        assetStats,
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
        const assetStats: Record<string, AssetStats> = {};
        const assets = getUniqueAssets(trades);
        for (const asset of assets) {
          const assetSessions = sessions.filter((s) => s.asset === asset);
          assetStats[asset] = computeAssetStats(assetSessions, asset);
        }
        set({ trades, sessions, metrics, assetStats });
      }
    } catch {
      // DB might be empty — that's OK
    }
  },

  clearAllData: async () => {
    await clearAllData();
    set({
      trades: [],
      sessions: [],
      metrics: EMPTY_METRICS,
      assetStats: {},
      lastImportedAt: null,
      patternAlerts: [],
    });
  },

  setSelectedAssets: (assets) => set({ selectedAssets: assets }),

  setDateRange: (start, end) =>
    set({ dateRangeStart: start, dateRangeEnd: end }),

  updateSettings: (partial) =>
    set((state) => ({
      settings: { ...state.settings, ...partial },
    })),
}));
