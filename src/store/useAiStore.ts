import { create } from 'zustand';
import { testOllamaConnection, generateWithOllama } from '@/ai/client';
import {
  buildSessionCommentaryPrompt,
  buildDailySummaryPrompt,
  buildPatternExplanationPrompt,
  buildAiChatPrompt,
} from '@/ai/prompts';
import {
  serializeSessionForAi,
  serializeDailyStatsForAi,
  serializePatternsForAi,
  serializeChatContext,
} from '@/ai/serializers';
import { useTradeStore } from './useTradeStore';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

interface AiStore {
  // Connection
  isConnected: boolean;
  availableModels: string[];
  connectionError: string | null;

  // Generated content (cached in memory)
  sessionCommentary: Record<string, string>;
  dailySummaries: Record<string, string>;
  patternNarrative: string | null;

  // Chat
  chatMessages: AiChatMessage[];

  // State
  isLoading: boolean;
  error: string | null;

  // Actions
  testConnection: () => Promise<void>;
  generateSessionCommentary: (sessionId: string) => Promise<void>;
  generateDailySummary: (day: string) => Promise<void>;
  generatePatternNarrative: () => Promise<void>;
  sendChatMessage: (message: string) => Promise<void>;
  clearChat: () => void;
  regenerateSessionCommentary: (sessionId: string) => Promise<void>;
}

function getOllamaConfig() {
  const store = useTradeStore.getState();
  return {
    endpoint: store.settings.ollamaConfig.endpoint,
    model: store.settings.ollamaConfig.model,
  };
}

export const useAiStore = create<AiStore>((set, get) => ({
  isConnected: false,
  availableModels: [],
  connectionError: null,
  sessionCommentary: {},
  dailySummaries: {},
  patternNarrative: null,
  chatMessages: [],
  isLoading: false,
  error: null,

  testConnection: async () => {
    const { endpoint } = getOllamaConfig();
    set({ isLoading: true, connectionError: null });
    try {
      const result = await testOllamaConnection(endpoint);
      set({
        isConnected: result.ok,
        availableModels: result.models,
        isLoading: false,
        connectionError: result.ok ? null : 'Could not reach Ollama',
      });
      // Sync connection state to trade store
      useTradeStore.getState().updateSettings({
        ollamaConfig: {
          ...useTradeStore.getState().settings.ollamaConfig,
          isConnected: result.ok,
        },
      });
    } catch (err) {
      set({
        isConnected: false,
        isLoading: false,
        connectionError:
          err instanceof Error ? err.message : 'Connection failed',
      });
    }
  },

  generateSessionCommentary: async (sessionId: string) => {
    const { endpoint, model } = getOllamaConfig();
    const tradeStore = useTradeStore.getState();
    const session = tradeStore.sessions.find(
      (s) => s.sessionId === sessionId,
    );
    if (!session) return;

    set({ isLoading: true, error: null });

    try {
      // Find prior result and streak
      const chronological = tradeStore.sessions
        .filter((s) => s.closeTime !== null)
        .sort((a, b) => a.openTime.getTime() - b.openTime.getTime());
      const idx = chronological.findIndex(
        (s) => s.sessionId === sessionId,
      );
      const prev =
        idx > 0 ? chronological[idx - 1] : null;
      const priorResult = prev
        ? `${prev.netPnl >= 0 ? 'Won' : 'Lost'} ${prev.netPnl >= 0 ? '+' : ''}$${prev.netPnl.toFixed(2)}`
        : 'No prior session';

      let streak = 0;
      let streakType: 'win' | 'loss' | 'none' = 'none';
      for (let i = idx - 1; i >= 0; i--) {
        const s = chronological[i]!;
        const r = s.netPnl >= 0 ? ('win' as const) : ('loss' as const);
        if (streakType === 'none') {
          streakType = r;
          streak = 1;
        } else if (r === streakType) {
          streak++;
        } else {
          break;
        }
      }
      const streakStr =
        streak > 0
          ? `${streak} ${streakType}${streak > 1 ? 's' : ''}`
          : 'no streak';

      const input = serializeSessionForAi(session, priorResult, streakStr);
      const prompt = buildSessionCommentaryPrompt(input);
      const result = await generateWithOllama(endpoint, {
        model,
        prompt,
      });

      set((state) => ({
        sessionCommentary: {
          ...state.sessionCommentary,
          [sessionId]: result.response,
        },
        isLoading: false,
      }));
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error
            ? `Ollama offline: ${err.message}`
            : 'Generation failed',
      });
    }
  },

  generateDailySummary: async (day: string) => {
    const { endpoint, model } = getOllamaConfig();
    const tradeStore = useTradeStore.getState();
    const stats = tradeStore.dailyStats.find((d) => d.date === day);
    if (!stats) return;

    set({ isLoading: true, error: null });

    try {
      const daySessions = tradeStore.getSessionsForDay(day);
      const input = serializeDailyStatsForAi(stats, daySessions);
      const prompt = buildDailySummaryPrompt(input);
      const result = await generateWithOllama(endpoint, {
        model,
        prompt,
      });

      set((state) => ({
        dailySummaries: { ...state.dailySummaries, [day]: result.response },
        isLoading: false,
      }));
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error
            ? `Ollama offline: ${err.message}`
            : 'Generation failed',
      });
    }
  },

  generatePatternNarrative: async () => {
    const { endpoint, model } = getOllamaConfig();
    const tradeStore = useTradeStore.getState();
    const { detectPatterns } = await import('@/engine/patterns');
    const patterns = detectPatterns(tradeStore.sessions);

    if (patterns.length === 0) {
      set({ patternNarrative: 'No significant patterns detected in your trading data.' });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const input = serializePatternsForAi(patterns, tradeStore.metrics);
      const prompt = buildPatternExplanationPrompt(input);
      const result = await generateWithOllama(endpoint, {
        model,
        prompt,
      });

      set({ patternNarrative: result.response, isLoading: false });
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error
            ? `Ollama offline: ${err.message}`
            : 'Generation failed',
      });
    }
  },

  sendChatMessage: async (message: string) => {
    const { endpoint, model } = getOllamaConfig();
    const tradeStore = useTradeStore.getState();

    const userMsg: AiChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      chatMessages: [...state.chatMessages, userMsg],
      isLoading: true,
      error: null,
    }));

    try {
      const { detectPatterns } = await import('@/engine/patterns');
      const patterns = detectPatterns(tradeStore.sessions);
      const ctx = serializeChatContext({
        metrics: tradeStore.metrics,
        assetStats: tradeStore.assetStats,
        sessions: tradeStore.sessions,
        patterns,
      });
      const systemPrompt = buildAiChatPrompt(ctx);

      const prompt = `[INST] ${systemPrompt}\n\nTrader question: ${message} [/INST]`;
      const result = await generateWithOllama(endpoint, {
        model,
        prompt,
      });

      const assistantMsg: AiChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.response,
        timestamp: new Date().toISOString(),
      };

      set((state) => ({
        chatMessages: [...state.chatMessages, assistantMsg],
        isLoading: false,
      }));
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error
            ? `Ollama offline: ${err.message}`
            : 'Chat failed',
      });
    }
  },

  clearChat: () => set({ chatMessages: [] }),

  regenerateSessionCommentary: async (sessionId: string) => {
    const { [sessionId]: _, ...rest } = get().sessionCommentary;
    set({ sessionCommentary: rest });
    await get().generateSessionCommentary(sessionId);
  },
}));
