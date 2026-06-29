import { create } from 'zustand';
import { DEFAULT_SETTINGS } from '@/types';
import type { OllamaConfig } from '@/types';

interface SettingsStore {
  ollamaConfig: OllamaConfig;
  rValue: number;
  glowIntensity: number;
  setOllamaConfig: (config: Partial<OllamaConfig>) => void;
  testOllamaConnection: () => Promise<boolean>;
  setRValue: (value: number) => void;
  setGlowIntensity: (value: number) => void;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ollamaConfig: DEFAULT_SETTINGS.ollamaConfig,
  rValue: DEFAULT_SETTINGS.rValue,
  glowIntensity: DEFAULT_SETTINGS.glowIntensity,

  setOllamaConfig: (config) =>
    set((state) => ({
      ollamaConfig: { ...state.ollamaConfig, ...config },
    })),

  testOllamaConnection: async () => {
    const { endpoint, model } = get().ollamaConfig;
    try {
      const resp = await fetch(`${endpoint}/api/tags`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!resp.ok) {
        set((state) => ({
          ollamaConfig: { ...state.ollamaConfig, isConnected: false },
        }));
        return false;
      }
      const data: { models?: { name: string }[] } = await resp.json();
      const models = data.models?.map((m) => m.name) ?? [];
      const hasModel =
        models.includes(model) || models.includes(`${model}:latest`);
      set((state) => ({
        ollamaConfig: { ...state.ollamaConfig, isConnected: hasModel },
      }));
      return hasModel;
    } catch {
      set((state) => ({
        ollamaConfig: { ...state.ollamaConfig, isConnected: false },
      }));
      return false;
    }
  },

  setRValue: (value) => set({ rValue: value }),
  setGlowIntensity: (value) => {
    set({ glowIntensity: value });
    document.documentElement.style.setProperty(
      '--glow-intensity',
      String(value),
    );
  },
}));
