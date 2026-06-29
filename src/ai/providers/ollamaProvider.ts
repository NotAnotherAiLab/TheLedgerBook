import type { AiProvider, GenericProviderConfig, AiProviderCapabilities } from './types';

function getMaxTokens(config: GenericProviderConfig): number {
  return (config as unknown as Record<string, unknown>).maxTokens as number ?? 1536;
}

export const ollamaProvider: AiProvider = {
  type: 'ollama',

  getCapabilities(): AiProviderCapabilities {
    return { chat: true, generate: true, modelsList: true };
  },

  async testConnection(config: GenericProviderConfig) {
    const baseUrl = config.endpoint ?? config.baseUrl;
    try {
      const resp = await fetch(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(5000) });
      if (!resp.ok) return { ok: false, models: [], error: `HTTP ${resp.status}` };
      const data = (await resp.json()) as { models?: { name: string }[] };
      const models = data.models?.map((m) => m.name) ?? [];
      const hasModel = models.includes(config.model) || models.includes(`${config.model}:latest`);
      return { ok: true, models, error: hasModel ? undefined : `Model "${config.model}" not found` };
    } catch (err) {
      return { ok: false, models: [], error: err instanceof Error ? err.message : 'Connection failed' };
    }
  },

  async generate(config: GenericProviderConfig, prompt: string, system?: string) {
    const baseUrl = config.endpoint ?? config.baseUrl;
    const maxTokens = getMaxTokens(config);
    const resp = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: config.model, prompt, system: system ?? '', stream: false, options: { temperature: 0.7, num_predict: maxTokens } }),
      signal: AbortSignal.timeout(60000),
    });
    if (!resp.ok) throw new Error(`Ollama error ${resp.status}`);
    const data = (await resp.json()) as { response: string };
    return data.response?.trim() ?? '';
  },

  async chat(config: GenericProviderConfig, messages) {
    const systemMsg = messages.find((m) => m.role === 'system');
    const prompt = messages.filter((m) => m.role !== 'system').map((m) => m.content).join('\n\n');
    return this.generate(config, prompt, systemMsg?.content);
  },
};
