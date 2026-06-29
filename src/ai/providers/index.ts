export { ollamaProvider } from './ollamaProvider';
export { openaiCompatibleProvider } from './openaiCompatibleProvider';
export { anthropicProvider } from './anthropicProvider';
export {
  PROVIDER_PRESETS,
  type AiProviderType,
  type ProviderPreset,
  type PresetDefinition,
  type AiProviderCapabilities,
  type AiProvider,
  type GenericProviderConfig,
} from './types';

import { ollamaProvider } from './ollamaProvider';
import { openaiCompatibleProvider } from './openaiCompatibleProvider';
import { anthropicProvider } from './anthropicProvider';
import { PROVIDER_PRESETS, type AiProviderType, type AiProvider, type PresetDefinition } from './types';

const providers: Record<AiProviderType, AiProvider> = {
  ollama: ollamaProvider,
  'openai-compatible': openaiCompatibleProvider,
  anthropic: anthropicProvider,
};

export function getProvider(type: AiProviderType): AiProvider {
  return providers[type] ?? ollamaProvider;
}

export function getPreset(preset: string): PresetDefinition {
  return (
    PROVIDER_PRESETS[preset as keyof typeof PROVIDER_PRESETS] ??
    PROVIDER_PRESETS.custom
  );
}

export const ALL_PRESETS = PROVIDER_PRESETS;
