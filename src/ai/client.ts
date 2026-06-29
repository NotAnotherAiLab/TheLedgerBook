export interface OllamaGenerateRequest {
  model: string;
  prompt: string;
  system?: string;
  stream?: boolean;
}

export interface OllamaGenerateResponse {
  response: string;
  done: boolean;
  model?: string;
}

export interface OllamaModelsResponse {
  models: { name: string; size: number; modified_at: string }[];
}

/**
 * Test connection to a local Ollama instance.
 * Returns available models if reachable.
 */
export async function testOllamaConnection(
  baseUrl: string,
): Promise<{ ok: boolean; models: string[] }> {
  try {
    const resp = await fetch(`${baseUrl}/api/tags`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!resp.ok) return { ok: false, models: [] };
    const data = (await resp.json()) as OllamaModelsResponse;
    return {
      ok: true,
      models: data.models?.map((m) => m.name) ?? [],
    };
  } catch {
    return { ok: false, models: [] };
  }
}

/**
 * Generate a response from a local Ollama model.
 */
export async function generateWithOllama(
  baseUrl: string,
  request: OllamaGenerateRequest,
): Promise<OllamaGenerateResponse> {
  const resp = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: request.model,
      prompt: request.prompt,
      system: request.system ?? '',
      stream: request.stream ?? false,
      options: {
        temperature: 0.7,
        num_predict: 512,
      },
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!resp.ok) {
    throw new Error(
      `Ollama returned ${resp.status}: ${resp.statusText}`,
    );
  }

  const data = (await resp.json()) as {
    response: string;
    done: boolean;
    model?: string;
  };

  return {
    response: data.response?.trim() ?? '',
    done: data.done ?? true,
    model: data.model,
  };
}
