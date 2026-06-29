export type AiProviderType = 'ollama' | 'openai-compatible' | 'anthropic';

export type ProviderPreset =
  | 'ollama'
  | 'deepseek'
  | 'openai'
  | 'anthropic'
  | 'gemini'
  | 'openrouter'
  | 'custom';

export interface PresetDefinition {
  type: AiProviderType;
  name: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
  note?: string;
}

export const PROVIDER_PRESETS: Record<ProviderPreset, PresetDefinition> = {
  ollama: { type: 'ollama', name: 'Ollama (Local)', baseUrl: 'http://localhost:11434', model: 'llama3', requiresKey: false, note: 'Local only. Start: ollama serve' },
  deepseek: { type: 'openai-compatible', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', requiresKey: true, note: 'OpenAI-compatible. Also: deepseek-reasoner' },
  openai: { type: 'openai-compatible', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini', requiresKey: true },
  anthropic: { type: 'anthropic', name: 'Anthropic', baseUrl: 'https://api.anthropic.com/v1', model: 'claude-3-5-sonnet-latest', requiresKey: true, note: 'Native Messages API. x-api-key header.' },
  gemini: { type: 'openai-compatible', name: 'Google Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.0-flash', requiresKey: true, note: 'OpenAI-compatible mode. Key from AI Studio.' },
  openrouter: { type: 'openai-compatible', name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini', requiresKey: true, note: 'Multi-provider gateway.' },
  custom: { type: 'openai-compatible', name: 'Custom', baseUrl: 'https://api.example.com/v1', model: '', requiresKey: true, note: 'Enter your own base URL and model.' },
};

export interface AiProviderCapabilities {
  chat: boolean;
  generate: boolean;
  modelsList: boolean;
}

export interface GenericProviderConfig {
  baseUrl: string;
  model: string;
  apiKey?: string;
  // Ollama-specific
  endpoint?: string;
}

export interface AiProvider {
  type: AiProviderType;
  getCapabilities(): AiProviderCapabilities;
  testConnection(config: GenericProviderConfig): Promise<{ ok: boolean; models: string[]; error?: string }>;
  generate(config: GenericProviderConfig, prompt: string, system?: string): Promise<string>;
  chat(config: GenericProviderConfig, messages: { role: 'system' | 'user' | 'assistant'; content: string }[]): Promise<string>;
}
