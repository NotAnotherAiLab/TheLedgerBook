import type { AiProvider, AiProviderConfig, AiProviderCapabilities } from './types';

export const ollamaProvider: AiProvider = {
  type: 'ollama',

  getCapabilities(): AiProviderCapabilities {
    return { chat: true, generate: true, modelsList: true };
  },

  async testConnection(config: AiProviderConfig) {
    try {
      const resp = await fetch(`${config.baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!resp.ok) {
        return { ok: false, models: [], error: `HTTP ${resp.status}` };
      }
      const data = (await resp.json()) as {
        models?: { name: string }[];
      };
      const models = data.models?.map((m) => m.name) ?? [];
      const hasModel =
        models.includes(config.model) ||
        models.includes(`${config.model}:latest`);
      return {
        ok: true,
        models,
        error: hasModel ? undefined : `Model "${config.model}" not found`,
      };
    } catch (err) {
      return {
        ok: false,
        models: [],
        error: err instanceof Error ? err.message : 'Connection failed',
      };
    }
  },

  async generate(config: AiProviderConfig, prompt: string, system?: string) {
    const resp = await fetch(`${config.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.model,
        prompt,
        system: system ?? '',
        stream: false,
        options: { temperature: 0.7, num_predict: 512 },
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!resp.ok) {
      throw new Error(`Ollama error ${resp.status}: ${resp.statusText}`);
    }

    const data = (await resp.json()) as { response: string };
    return data.response?.trim() ?? '';
  },

  async chat(
    config: AiProviderConfig,
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  ) {
    // Ollama chat uses a combined prompt from messages
    const systemMsg = messages.find((m) => m.role === 'system');
    const userMsgs = messages.filter((m) => m.role !== 'system');
    const prompt = userMsgs.map((m) => m.content).join('\n\n');
    return this.generate(config, prompt, systemMsg?.content);
  },
};
