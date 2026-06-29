export const MODEL_CATALOG: Record<string, { models: string[]; note?: string }> = {
  ollama: {
    models: ['llama3', 'llama3.1', 'llama3.2', 'mistral', 'qwen2.5', 'phi3', 'gemma2'],
    note: 'Full model list fetched via /api/tags when connected.',
  },
  deepseek: {
    models: ['deepseek-chat', 'deepseek-reasoner'],
    note: 'deepseek-chat for general use, deepseek-reasoner for complex analysis.',
  },
  openai: {
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo', 'o1-mini', 'o3-mini'],
  },
  anthropic: {
    models: ['claude-3-5-sonnet-latest', 'claude-3-opus-latest', 'claude-3-haiku-latest'],
  },
  gemini: {
    models: ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'],
    note: 'Gemini via OpenAI-compatible mode.',
  },
  openrouter: {
    models: ['openai/gpt-4o-mini', 'anthropic/claude-3-5-sonnet', 'deepseek/deepseek-chat', 'google/gemini-2.0-flash'],
    note: 'Multi-provider gateway.',
  },
};

// ─── Key Persistence ───

export type KeyPersistenceMode = 'memory' | 'session' | 'device';

interface StoredKey {
  value: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt?: string;
}

function getKeyStorageKey(providerType: string, baseUrl: string): string {
  // Scope by provider type + base URL so keys don't leak across providers
  const id = `${providerType}:${baseUrl.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40)}`;
  return `tlb:apikey:${id}`;
}

export function saveApiKey(key: string, mode: KeyPersistenceMode, providerType: string, baseUrl: string): void {
  if (mode === 'memory') return;
  try {
    const storageKey = getKeyStorageKey(providerType, baseUrl);
    const stored: StoredKey = {
      value: key,
      createdAt: new Date().toISOString(),
      lastUsedAt: new Date().toISOString(),
      expiresAt: mode === 'device' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : undefined,
    };
    const json = JSON.stringify(stored);
    if (mode === 'session') sessionStorage.setItem(storageKey, json);
    else if (mode === 'device') localStorage.setItem(storageKey, json);
  } catch { /* silently fail */ }
}

export function loadApiKey(mode: KeyPersistenceMode, providerType: string, baseUrl: string): string | null {
  if (mode === 'memory') return null;
  try {
    const storageKey = getKeyStorageKey(providerType, baseUrl);
    const raw = mode === 'session' ? sessionStorage.getItem(storageKey) : localStorage.getItem(storageKey);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredKey;

    // Check TTL
    if (stored.expiresAt && new Date(stored.expiresAt) < new Date()) {
      forgetApiKey(providerType, baseUrl);
      return null;
    }

    // Update last used
    stored.lastUsedAt = new Date().toISOString();
    const json = JSON.stringify(stored);
    if (mode === 'session') sessionStorage.setItem(storageKey, json);
    else if (mode === 'device') localStorage.setItem(storageKey, json);

    return stored.value;
  } catch {
    return null;
  }
}

export function forgetApiKey(providerType?: string, baseUrl?: string): void {
  try {
    if (providerType && baseUrl) {
      const key = getKeyStorageKey(providerType, baseUrl);
      sessionStorage.removeItem(key);
      localStorage.removeItem(key);
    } else {
      // Forget all
      for (const k of Object.keys(sessionStorage)) if (k.startsWith('tlb:apikey:')) sessionStorage.removeItem(k);
      for (const k of Object.keys(localStorage)) if (k.startsWith('tlb:apikey:')) localStorage.removeItem(k);
    }
  } catch { /* silently fail */ }
}

export function getModelSuggestions(provider: string, preset: string, liveModels: string[]): string[] {
  if (liveModels.length > 0) return liveModels;
  const key = preset || provider;
  const catalog = MODEL_CATALOG[key];
  if (catalog?.models.length) return catalog.models;
  return [];
}

// ─── AI Status ───

export type AiGlobalStatus = 'ready' | 'connected' | 'offline' | 'needs-key' | 'error';

export function computeAiStatus(params: {
  providerType: string;
  isConnected: boolean;
  connectionError: string | null;
  apiKey: string | null;
  requiresKey: boolean;
}): AiGlobalStatus {
  if (!params.isConnected && params.connectionError) return 'error';
  if (!params.isConnected && params.requiresKey && !params.apiKey) return 'needs-key';
  if (params.isConnected && params.providerType === 'ollama') return 'connected';
  if (params.isConnected) return 'connected';
  if (!params.requiresKey && params.providerType === 'ollama') return 'ready';
  return 'offline';
}

export const AI_STATUS_LABELS: Record<AiGlobalStatus, string> = {
  ready: 'AI READY',
  connected: 'AI CONNECTED',
  offline: 'AI OFFLINE',
  'needs-key': 'AI NEEDS KEY',
  error: 'AI ERROR',
};
