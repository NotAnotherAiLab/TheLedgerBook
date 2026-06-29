import type { AiProvider, AiProviderCapabilities, GenericProviderConfig } from './types';
function getMaxTokens(config: GenericProviderConfig): number {
  return (config as unknown as Record<string, unknown>).maxTokens as number ?? 1536;
}


export const anthropicProvider: AiProvider = {
  type: 'anthropic',

  getCapabilities(): AiProviderCapabilities {
    return { chat: true, generate: true, modelsList: false };
  },

  async testConnection(config: GenericProviderConfig) {
    if (!config.apiKey) {
      return { ok: false, models: [], error: 'API key required' };
    }
    try {
      const base = config.baseUrl.replace(/\/+$/, '');
      const resp = await fetch(`${base}/messages`, {
        method: 'POST',
        headers: {
          'x-api-key': config.apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model: config.model, max_tokens: 1, messages: [{ role: 'user', content: 'ping' }] }),
        signal: AbortSignal.timeout(10000),
      });
      if (resp.status === 401 || resp.status === 403) {
        return { ok: false, models: [], error: `Unauthorized (HTTP ${resp.status})` };
      }
      if (resp.ok) return { ok: true, models: [config.model] };
      const text = await resp.text().catch(() => '');
      return { ok: false, models: [], error: `Error ${resp.status}: ${text.slice(0, 150)}` };
    } catch (err) {
      return { ok: false, models: [], error: err instanceof Error ? err.message : 'Connection failed' };
    }
  },

  async generate(config: GenericProviderConfig, prompt: string, system?: string) {
    const msgs: { role: 'system' | 'user' | 'assistant'; content: string }[] = [];
    if (system) msgs.push({ role: 'system', content: system });
    msgs.push({ role: 'user', content: prompt });
    return this.chat(config, msgs);
  },

  async chat(config: GenericProviderConfig, messages) {
    if (!config.apiKey) throw new Error('API key required for Anthropic');
    const base = config.baseUrl.replace(/\/+$/, '');
    const systemMsg = messages.find((m) => m.role === 'system');
    const chatMsgs = messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role, content: m.content }));

    const body: Record<string, unknown> = { model: config.model, max_tokens: getMaxTokens(config), messages: chatMsgs };
    if (systemMsg) body.system = systemMsg.content;

    const resp = await fetch(`${base}/messages`, {
      method: 'POST',
      headers: { 'x-api-key': config.apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });

    if (!resp.ok) {
      const text = await resp.text().catch(() => '');
      throw new Error(`Anthropic ${resp.status}: ${text.slice(0, 200)}`);
    }

    const data = (await resp.json()) as { content?: { type: string; text?: string }[] };
    return data.content?.find((c) => c.type === 'text')?.text?.trim() ?? '';
  },
};
