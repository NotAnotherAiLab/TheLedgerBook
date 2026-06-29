export const MODEL_CATALOG: Record<string, { models: string[]; note?: string }> = {
  ollama: {
    models: ['llama3', 'llama3.1', 'llama3.2', 'mistral', 'qwen2.5', 'phi3', 'gemma2'],
    note: 'Full model list fetched via /api/tags when connected.',
  },
  deepseek: {
    models: ['deepseek-chat', 'deepseek-reasoner'],
    note: 'DeepSeek API models. deepseek-chat for general use.',
  },
  openai: {
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo', 'o1-mini', 'o3-mini'],
    note: 'Official OpenAI models.',
  },
  anthropic: {
    models: ['claude-3-5-sonnet-latest', 'claude-3-opus-latest', 'claude-3-haiku-latest'],
    note: 'Anthropic Claude models via native API.',
  },
  gemini: {
    models: ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'],
    note: 'Gemini via OpenAI-compatible mode.',
  },
  openrouter: {
    models: ['openai/gpt-4o-mini', 'anthropic/claude-3-5-sonnet', 'deepseek/deepseek-chat', 'google/gemini-2.0-flash'],
    note: 'Multi-provider gateway. Many models available.',
  },
};

export type KeyPersistenceMode = 'memory' | 'session' | 'device';

export function saveApiKey(key: string, mode: KeyPersistenceMode): void {
  try {
    if (mode === 'session') sessionStorage.setItem('tlb-apikey', key);
    else if (mode === 'device') localStorage.setItem('tlb-apikey', key);
  } catch { /* silently fail */ }
}

export function loadApiKey(mode: KeyPersistenceMode): string | null {
  try {
    if (mode === 'session') return sessionStorage.getItem('tlb-apikey');
    if (mode === 'device') return localStorage.getItem('tlb-apikey');
  } catch { /* silently fail */ }
  return null;
}

export function forgetApiKey(): void {
  try {
    sessionStorage.removeItem('tlb-apikey');
    localStorage.removeItem('tlb-apikey');
  } catch { /* silently fail */ }
}

export function getModelSuggestions(provider: string, preset: string, liveModels: string[]): string[] {
  // Prefer live models if available
  if (liveModels.length > 0) return liveModels;

  // Fall back to curated catalog
  const key = preset || provider;
  const catalog = MODEL_CATALOG[key];
  if (catalog?.models.length) return catalog.models;

  return [];
}
