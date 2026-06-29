export type AiProviderType = 'ollama' | 'openai-compatible';

export interface AiProviderConfig {
  type: AiProviderType;
  name: string;
  baseUrl: string;
  model: string;
  apiKey?: string;
  enabled: boolean;
}

export interface AiProviderCapabilities {
  chat: boolean;
  generate: boolean;
  modelsList: boolean;
}

export interface AiProvider {
  type: AiProviderType;
  getCapabilities(): AiProviderCapabilities;
  testConnection(
    config: AiProviderConfig,
  ): Promise<{ ok: boolean; models: string[]; error?: string }>;
  generate(
    config: AiProviderConfig,
    prompt: string,
    system?: string,
  ): Promise<string>;
  chat(
    config: AiProviderConfig,
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  ): Promise<string>;
}
