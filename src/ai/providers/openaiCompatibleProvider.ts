import type { AiProvider, GenericProviderConfig, AiProviderCapabilities } from './types';
function getMaxTokens(config: GenericProviderConfig): number {
  return (config as unknown as Record<string, unknown>).maxTokens as number ?? 1536;
}


export const openaiCompatibleProvider: AiProvider = {
  type: 'openai-compatible',

  getCapabilities(): AiProviderCapabilities {
    return { chat: true, generate: true, modelsList: true };
  },

  async testConnection(config: GenericProviderConfig) {
    if (!config.apiKey) {
      return { ok: false, models: [], error: 'API key required' };
    }

    try {
      // Trim trailing slashes
      const base = config.baseUrl.replace(/\/+$/, '');

      // Try listing models
      const resp = await fetch(`${base}/models`, {
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (resp.status === 401 || resp.status === 403) {
        return {
          ok: false,
          models: [],
          error: `Unauthorized — check your API key (HTTP ${resp.status})`,
        };
      }

      if (!resp.ok) {
        // Some providers don't support /models; try a simple chat completion as ping
        const pingResp = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: config.model,
            messages: [{ role: 'user', content: 'ping' }],
            max_tokens: 1,
          }),
          signal: AbortSignal.timeout(10000),
        });

        if (pingResp.ok) {
          return { ok: true, models: [config.model] };
        }

        return {
          ok: false,
          models: [],
          error: `Provider returned ${pingResp.status}: ${pingResp.statusText}`,
        };
      }

      const data = (await resp.json()) as {
        data?: { id: string }[];
      };
      const models = (data.data ?? []).map((m) => m.id);

      return {
        ok: true,
        models: models.length > 0 ? models : [config.model],
      };
    } catch (err) {
      return {
        ok: false,
        models: [],
        error: err instanceof Error ? err.message : 'Connection failed',
      };
    }
  },

  async generate(config: GenericProviderConfig, prompt: string, system?: string) {
    const messages: { role: string; content: string }[] = [];
    if (system) messages.push({ role: 'system', content: system });
    messages.push({ role: 'user', content: prompt });

    return this.chat(
      config,
      messages as { role: 'system' | 'user' | 'assistant'; content: string }[],
    );
  },

  async chat(
    config: GenericProviderConfig,
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  ) {
    if (!config.apiKey) {
      throw new Error('API key required for OpenAI-compatible provider');
    }

    const base = config.baseUrl.replace(/\/+$/, '');
    const endpoint = `${base}/chat/completions`;

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: 0.7,
        max_tokens: getMaxTokens(config),
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!resp.ok) {
      const text = await resp.text().catch(() => '');
      throw new Error(
        `Provider error ${resp.status}: ${resp.statusText}${text ? ` — ${text.slice(0, 200)}` : ''}`,
      );
    }

    const data = (await resp.json()) as {
      choices?: { message?: { content?: string } }[];
    };

    return data.choices?.[0]?.message?.content?.trim() ?? '';
  },
};
