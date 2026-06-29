import { create } from 'zustand';
import { getProvider, getPreset } from '@/ai/providers';
import type { AiProviderType, GenericProviderConfig } from '@/ai/providers/types';
import {
  buildSessionCommentaryPrompt,
  buildDailySummaryPrompt,
  buildPatternExplanationPrompt,
  buildModeSystemPrompt,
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

export type ResponseDepth = 'compact' | 'standard' | 'deep';


function getResponseDepth(): ResponseDepth {
  const depth = useAppSettingsStore.getState().responseDepth;
  return depth;
}


import type { KeyPersistenceMode } from '@/ai/modelCatalog';

export const useAppSettingsStore = create<{
  responseDepth: ResponseDepth;
  useFullContext: boolean;
  keyPersistenceMode: KeyPersistenceMode;
  setResponseDepth: (d: ResponseDepth) => void;
  setFullContext: (v: boolean) => void;
  setKeyPersistenceMode: (m: KeyPersistenceMode) => void;
}>((set) => ({
  responseDepth: 'standard',
  useFullContext: false,
  keyPersistenceMode: 'memory',
  setResponseDepth: (d) => set({ responseDepth: d }),
  setFullContext: (v) => set({ useFullContext: v }),
  setKeyPersistenceMode: (m) => set({ keyPersistenceMode: m }),
}));

// ─── Main AI Store ───

interface AiStore {
  selectedProvider: AiProviderType;
  providerConfig: GenericProviderConfig;
  isConnected: boolean;
  availableModels: string[];
  connectionError: string | null;
  sessionCommentary: Record<string, string>;
  dailySummaries: Record<string, string>;
  patternNarrative: string | null;
  chatMessages: AiChatMessage[];
  currentPage: string;
  isLoading: boolean;
  lastCheckTime: number;
  error: string | null;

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
  quietBackgroundCheck: () => Promise<void>;
}

function getConfig(state: AiStore): GenericProviderConfig {
  const tradeSettings = useTradeStore.getState().settings;
  return {
    ...state.providerConfig,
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
  providerConfig: (() => {
    const p = getPreset('ollama');
    return { baseUrl: p.baseUrl, model: p.model, apiKey: undefined };
  })(),
  isConnected: false,
  availableModels: [],
  connectionError: null,
  sessionCommentary: {},
  dailySummaries: {},
  patternNarrative: null,
  chatMessages: [],
  currentPage: 'AI Coach',
  isLoading: false,
  lastCheckTime: 0,
  error: null,

  setSelectedProvider: (provider) =>
    set({
      selectedProvider: provider,
      isConnected: false,
      availableModels: [],
      connectionError: null,
    }),

  setProviderConfig: (partial) =>
    set((s) => ({ providerConfig: { ...s.providerConfig, ...partial } })),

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
      if (state.selectedProvider === 'ollama') {
        useTradeStore.getState().updateSettings({
          ollamaConfig: {
            ...useTradeStore.getState().settings.ollamaConfig,
            isConnected: result.ok,
          },
        });
      }
    } catch (err) {
      set({ isConnected: false, isLoading: false, connectionError: err instanceof Error ? err.message : 'Connection failed' });
    }
  },

  quietBackgroundCheck: async () => {
    const state = get();
    // 60-second minimum between checks
    if (Date.now() - state.lastCheckTime < 60000) return;

    const config = getConfig(state);
    const provider = getProvider(state.selectedProvider);

    // Skip if provider needs key but none loaded
    if (state.selectedProvider !== 'ollama' && !config.apiKey) return;

    set({ lastCheckTime: Date.now() });
    try {
      const result = await provider.testConnection(config);
      set({
        isConnected: result.ok,
        availableModels: result.models,
        connectionError: result.error ?? (result.ok ? null : 'Connection failed'),
      });
      if (state.selectedProvider === 'ollama') {
        useTradeStore.getState().updateSettings({
          ollamaConfig: { ...useTradeStore.getState().settings.ollamaConfig, isConnected: result.ok },
        });
      }
    } catch (err) {
      set({
        isConnected: false,
        lastCheckTime: Date.now(),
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
      const chronological = tradeStore.sessions.filter((s) => s.closeTime !== null).sort((a, b) => a.openTime.getTime() - b.openTime.getTime());
      const idx = chronological.findIndex((s) => s.sessionId === sessionId);
      const prev = idx > 0 ? chronological[idx - 1] : null;
      const priorResult = prev ? `${prev.netPnl >= 0 ? 'Won' : 'Lost'} ${prev.netPnl >= 0 ? '+' : ''}$${prev.netPnl.toFixed(2)}` : 'No prior session';
      let streak = 0; let streakType: 'win' | 'loss' | 'none' = 'none';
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
      set((s) => ({ sessionCommentary: { ...s.sessionCommentary, [sessionId]: response }, isLoading: false }));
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
      set((s) => ({ dailySummaries: { ...s.dailySummaries, [day]: response }, isLoading: false }));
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
    if (patterns.length === 0) { set({ patternNarrative: 'No significant patterns detected.' }); return; }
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
    const depth = getResponseDepth();

    const userMsg: AiChatMessage = { id: crypto.randomUUID(), role: 'user', content: message, timestamp: new Date().toISOString() };
    set((s) => ({ chatMessages: [...s.chatMessages, userMsg], isLoading: true, error: null }));

    try {
      const { detectPatterns } = await import('@/engine/patterns');
      const { classifyQuery } = await import('@/ai/classifier');
      const { buildGlobalContext, buildDashboardContext, buildAppStructureContext } = await import('@/ai/contextAssembler');

      const patterns = detectPatterns(tradeStore.sessions);
      const classification = classifyQuery(message, state.currentPage);

      const globalCtx = buildGlobalContext(tradeStore.metrics, tradeStore.assetStats, patterns, tradeStore.sessions);
      const pageCtx = buildDashboardContext(tradeStore.metrics, tradeStore.sessions, patterns);

      const depthInstruction = depth === 'deep'
        ? '\n\nRESPONSE DEPTH: DEEP. Provide thorough analysis with evidence, concrete recommendations, and structured output. Use full paragraphs. Cite specific numbers.'
        : depth === 'compact'
          ? '\n\nRESPONSE DEPTH: COMPACT. Be concise. One key insight, one actionable item. Keep it brief.'
          : '\n\nRESPONSE DEPTH: STANDARD. Balanced analysis. Provide reasoning with evidence.';

      const systemPrompt = buildModeSystemPrompt({
        mode: classification.mode,
        globalContext: globalCtx,
        pageContext: pageCtx + depthInstruction,
        appStructure: classification.mode === 'dashboard-ux-advisor' ? buildAppStructureContext() : undefined,
      }) + '\n\nFORMAT YOUR RESPONSE CLEARLY. Use line breaks between sections. Do not return a single compressed paragraph. Structure your output for readability.';

      const recentMemory = state.chatMessages.slice(-6);
      const memoryBlock = recentMemory.length > 0
        ? `Previous conversation:\n${recentMemory.map((m) => `${m.role}: ${m.content.slice(0, 300)}`).join('\n')}`
        : '';

      const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
        { role: 'system', content: systemPrompt },
      ];
      if (memoryBlock) messages.push({ role: 'user', content: memoryBlock });
      messages.push({ role: 'user', content: message });

      // Inject max tokens from depth setting
      const depthTokens = { compact: 512, standard: 1536, deep: 3072 };
      const configWithTokens = { ...config, maxTokens: depthTokens[depth] };
      const response = await provider.chat(configWithTokens, messages);

      const assistantMsg: AiChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: response, timestamp: new Date().toISOString() };
      set((s) => ({ chatMessages: [...s.chatMessages, assistantMsg], isLoading: false }));
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Chat failed' });
    }
  },

  setCurrentPage: (page) => set({ currentPage: page }),
  clearChat: () => set({ chatMessages: [] }),
  regenerateSessionCommentary: async (sessionId: string) => {
    const { [sessionId]: _, ...rest } = get().sessionCommentary;
    set({ sessionCommentary: rest });
    await get().generateSessionCommentary(sessionId);
  },
}));
