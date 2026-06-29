import { create } from 'zustand';
import { getProvider, getPreset } from '@/ai/providers';
import type { AiProviderType, GenericProviderConfig } from '@/ai/providers/types';
import {
  buildSessionCommentaryPrompt,
  buildDailySummaryPrompt,
  buildPatternExplanationPrompt,
} from '@/ai/prompts';
import {
  serializeSessionForAi,
  serializeDailyStatsForAi,
  serializePatternsForAi,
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
  providerConfig: GenericProviderConfig;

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
  currentPage: string;

  // State
  isLoading: boolean;
  error: string | null;

  // Actions
  setSelectedProvider: (provider: AiProviderType) => void;
  setProviderConfig: (partial: Partial<GenericProviderConfig>) => void;
  testConnection: () => Promise<void>;
  generateSessionCommentary: (sessionId: string) => Promise<void>;
  generateDailySummary: (day: string) => Promise<void>;
  generatePatternNarrative: () => Promise<void>;
  sendChatMessage: (message: string) => Promise<void>;
  setCurrentPage: (page: string) => void;
  clearChat: () => void;
  regenerateSessionCommentary: (sessionId: string) => Promise<void>;
}

function getConfig(state: AiStore): GenericProviderConfig {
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
  providerConfig: getPreset('ollama'),
  isConnected: false,
  availableModels: [],
  connectionError: null,
  sessionCommentary: {},
  dailySummaries: {},
  patternNarrative: null,
  chatMessages: [],
  currentPage: 'AI Coach',
  isLoading: false,
  error: null,

  setSelectedProvider: (provider) => {
    set({
      selectedProvider: provider,
      providerConfig: getPreset(provider),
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
      const { classifyQuery } = await import('@/ai/classifier');
      const { buildGlobalContext, buildDashboardContext, buildAppStructureContext } = await import('@/ai/contextAssembler');
      const { buildModeSystemPrompt } = await import('@/ai/prompts');

      const patterns = detectPatterns(tradeStore.sessions);
      const classification = classifyQuery(message, state.currentPage);

      // Build rich context
      const globalCtx = buildGlobalContext(
        tradeStore.metrics,
        tradeStore.assetStats,
        patterns,
        tradeStore.sessions,
      );

      // Page-specific context
      const pageCtx = buildDashboardContext(tradeStore.metrics, tradeStore.sessions, patterns);

      const systemPrompt = buildModeSystemPrompt({
        mode: classification.mode,
        globalContext: globalCtx,
        pageContext: pageCtx,
        appStructure: classification.mode === 'dashboard-ux-advisor' ? buildAppStructureContext() : undefined,
      });

      // Compact chat memory (last 3 exchanges)
      const recentMemory = state.chatMessages.slice(-6);
      const memoryBlock = recentMemory.length > 0
        ? `Previous conversation:\n${recentMemory.map((m) => `${m.role}: ${m.content.slice(0, 200)}`).join('\n')}`
        : '';

      const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
        { role: 'system', content: systemPrompt },
      ];

      if (memoryBlock) {
        messages.push({ role: 'user', content: memoryBlock });
      }

      messages.push({ role: 'user', content: message });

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

  setCurrentPage: (page: string) => set({ currentPage: page }),

  regenerateSessionCommentary: async (sessionId: string) => {
    const { [sessionId]: _, ...rest } = get().sessionCommentary;
    set({ sessionCommentary: rest });
    await get().generateSessionCommentary(sessionId);
  },
}));
