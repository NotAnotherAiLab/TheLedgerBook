import { create } from 'zustand';
import { getProvider, getDefaultProviderConfig } from '@/ai/providers';
import type { AiProviderType, AiProviderConfig } from '@/ai/providers/types';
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
  // Provider
  selectedProvider: AiProviderType;
  providerConfig: AiProviderConfig;

  // Connection
  isConnected: boolean;
  availableModels: string[];
  connectionError: string | null;

  // Generated content
  sessionCommentary: Record<string, string>;
  dailySummaries: Record<string, string>;
  patternNarrative: string | null;

  // Chat
  chatMessages: AiChatMessage[];

  // State
  isLoading: boolean;
  error: string | null;

  // Actions
  setSelectedProvider: (provider: AiProviderType) => void;
  setProviderConfig: (partial: Partial<AiProviderConfig>) => void;
  testConnection: () => Promise<void>;
  generateSessionCommentary: (sessionId: string) => Promise<void>;
  generateDailySummary: (day: string) => Promise<void>;
  generatePatternNarrative: () => Promise<void>;
  sendChatMessage: (message: string) => Promise<void>;
  clearChat: () => void;
  regenerateSessionCommentary: (sessionId: string) => Promise<void>;
}

function getConfig(state: AiStore): AiProviderConfig {
  const tradeSettings = useTradeStore.getState().settings;
  return {
    ...state.providerConfig,
    // Sync base URL and model from trade settings for ollama
    ...(state.selectedProvider === 'ollama'
      ? {
          baseUrl: tradeSettings.ollamaConfig.endpoint,
          model: tradeSettings.ollamaConfig.model,
        }
      : {}),
  };
}

export const useAiStore = create<AiStore>((set, get) => ({
  selectedProvider: 'ollama',
  providerConfig: getDefaultProviderConfig('ollama'),
  isConnected: false,
  availableModels: [],
  connectionError: null,
  sessionCommentary: {},
  dailySummaries: {},
  patternNarrative: null,
  chatMessages: [],
  isLoading: false,
  error: null,

  setSelectedProvider: (provider) => {
    set({
      selectedProvider: provider,
      providerConfig: getDefaultProviderConfig(provider),
      isConnected: false,
      availableModels: [],
      connectionError: null,
    });
  },

  setProviderConfig: (partial) =>
    set((s) => ({
      providerConfig: { ...s.providerConfig, ...partial },
    })),

  testConnection: async () => {
    const state = get();
    const config = getConfig(state);
    const provider = getProvider(state.selectedProvider);

    set({ isLoading: true, connectionError: null });

    try {
      const result = await provider.testConnection(config);
      set({
        isConnected: result.ok,
        availableModels: result.models,
        isLoading: false,
        connectionError: result.error ?? (result.ok ? null : 'Connection failed'),
      });

      // Sync ollama connection state
      if (state.selectedProvider === 'ollama') {
        useTradeStore.getState().updateSettings({
          ollamaConfig: {
            ...useTradeStore.getState().settings.ollamaConfig,
            isConnected: result.ok,
          },
        });
      }
    } catch (err) {
      set({
        isConnected: false,
        isLoading: false,
        connectionError: err instanceof Error ? err.message : 'Connection failed',
      });
    }
  },

  generateSessionCommentary: async (sessionId: string) => {
    const state = get();
    const config = getConfig(state);
    const provider = getProvider(state.selectedProvider);

    const tradeStore = useTradeStore.getState();
    const session = tradeStore.sessions.find((s) => s.sessionId === sessionId);
    if (!session) return;

    set({ isLoading: true, error: null });

    try {
      const chronological = tradeStore.sessions
        .filter((s) => s.closeTime !== null)
        .sort((a, b) => a.openTime.getTime() - b.openTime.getTime());
      const idx = chronological.findIndex((s) => s.sessionId === sessionId);
      const prev = idx > 0 ? chronological[idx - 1] : null;
      const priorResult = prev
        ? `${prev.netPnl >= 0 ? 'Won' : 'Lost'} ${prev.netPnl >= 0 ? '+' : ''}$${prev.netPnl.toFixed(2)}`
        : 'No prior session';

      let streak = 0;
      let streakType: 'win' | 'loss' | 'none' = 'none';
      for (let i = idx - 1; i >= 0; i--) {
        const s = chronological[i]!;
        const r: 'win' | 'loss' = s.netPnl >= 0 ? 'win' : 'loss';
        if (streakType === 'none') { streakType = r; streak = 1; }
        else if (r === streakType) streak++;
        else break;
      }
      const streakStr = streak > 0 ? `${streak} ${streakType}${streak > 1 ? 's' : ''}` : 'no streak';

      const input = serializeSessionForAi(session, priorResult, streakStr);
      const prompt = buildSessionCommentaryPrompt(input);
      const response = await provider.generate(config, prompt);

      set((s) => ({
        sessionCommentary: { ...s.sessionCommentary, [sessionId]: response },
        isLoading: false,
      }));
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Generation failed' });
    }
  },

  generateDailySummary: async (day: string) => {
    const state = get();
    const config = getConfig(state);
    const provider = getProvider(state.selectedProvider);

    const tradeStore = useTradeStore.getState();
    const stats = tradeStore.dailyStats.find((d) => d.date === day);
    if (!stats) return;

    set({ isLoading: true, error: null });

    try {
      const daySessions = tradeStore.getSessionsForDay(day);
      const input = serializeDailyStatsForAi(stats, daySessions);
      const prompt = buildDailySummaryPrompt(input);
      const response = await provider.generate(config, prompt);

      set((s) => ({
        dailySummaries: { ...s.dailySummaries, [day]: response },
        isLoading: false,
      }));
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Generation failed' });
    }
  },

  generatePatternNarrative: async () => {
    const state = get();
    const config = getConfig(state);
    const provider = getProvider(state.selectedProvider);

    const tradeStore = useTradeStore.getState();
    const { detectPatterns } = await import('@/engine/patterns');
    const patterns = detectPatterns(tradeStore.sessions);

    if (patterns.length === 0) {
      set({ patternNarrative: 'No significant patterns detected.' });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const input = serializePatternsForAi(patterns, tradeStore.metrics);
      const prompt = buildPatternExplanationPrompt(input);
      const response = await provider.generate(config, prompt);
      set({ patternNarrative: response, isLoading: false });
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Generation failed' });
    }
  },

  sendChatMessage: async (message: string) => {
    const state = get();
    const config = getConfig(state);
    const provider = getProvider(state.selectedProvider);

    const tradeStore = useTradeStore.getState();

    const userMsg: AiChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };

    set((s) => ({
      chatMessages: [...s.chatMessages, userMsg],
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

      const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
        { role: 'system', content: buildAiChatPrompt(ctx) },
        ...state.chatMessages.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: message },
      ];

      const response = await provider.chat(config, messages);

      const assistantMsg: AiChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };

      set((s) => ({
        chatMessages: [...s.chatMessages, assistantMsg],
        isLoading: false,
      }));
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Chat failed' });
    }
  },

  clearChat: () => set({ chatMessages: [] }),

  regenerateSessionCommentary: async (sessionId: string) => {
    const { [sessionId]: _, ...rest } = get().sessionCommentary;
    set({ sessionCommentary: rest });
    await get().generateSessionCommentary(sessionId);
  },
}));
