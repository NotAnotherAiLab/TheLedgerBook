export { ollamaProvider } from './ollamaProvider';
export { openaiCompatibleProvider } from './openaiCompatibleProvider';
export type {
  AiProviderType,
  AiProviderConfig,
  AiProviderCapabilities,
  AiProvider,
} from './types';

import { ollamaProvider } from './ollamaProvider';
import { openaiCompatibleProvider } from './openaiCompatibleProvider';
import type { AiProvider, AiProviderType } from './types';

const providers: Record<AiProviderType, AiProvider> = {
  ollama: ollamaProvider,
  'openai-compatible': openaiCompatibleProvider,
};

export function getProvider(type: AiProviderType): AiProvider {
  return providers[type] ?? ollamaProvider;
}

export function getDefaultProviderConfig(
  type: AiProviderType,
): import('./types').AiProviderConfig {
  if (type === 'ollama') {
    return {
      type: 'ollama',
      name: 'Ollama (Local)',
      baseUrl: 'http://localhost:11434',
      model: 'llama3',
      enabled: true,
    };
  }
  return {
    type: 'openai-compatible',
    name: 'Custom',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    enabled: false,
  };
}
