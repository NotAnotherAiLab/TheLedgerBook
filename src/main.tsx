import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import '@/styles/hud-theme.css';
import App from './App';
import { useTradeStore } from '@/store/useTradeStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useAiStore, useAppSettingsStore } from '@/store/useAiStore';
import { loadPersistedSettings, savePersistedSettings, loadWorkspaceMeta } from '@/utils/persistence';
import { loadApiKey, saveApiKey } from '@/ai/modelCatalog';

// ─── Startup: restore persisted state ───
function HydrateStore() {
  useEffect(() => {
    void (async () => {
      const persisted = await loadPersistedSettings();
      if (persisted) {
        const aiStore = useAiStore.getState();
        aiStore.setProviderConfig({
          baseUrl: persisted.providerBaseUrl,
          model: persisted.providerModel,
        });
        if (persisted.selectedProvider) {
          aiStore.setSelectedProvider(persisted.selectedProvider as Parameters<typeof aiStore.setSelectedProvider>[0]);
        }
        useAppSettingsStore.getState().setResponseDepth(persisted.responseDepth);
        useAppSettingsStore.getState().setFullContext(persisted.useFullContext);

        const keyMode = (persisted.keyPersistenceMode as 'memory' | 'session' | 'device') ?? 'memory';
        useAppSettingsStore.getState().setKeyPersistenceMode(keyMode);
        if (keyMode !== 'memory') {
          const savedKey = loadApiKey(keyMode, persisted.selectedProvider, persisted.providerBaseUrl);
          if (savedKey) aiStore.setProviderConfig({ apiKey: savedKey });
        }
        useSettingsStore.getState().setGlowIntensity(persisted.glowIntensity);
        useSettingsStore.getState().setRValue(persisted.rValue);
      }
      const tradeStore = useTradeStore.getState();
      await tradeStore.loadFromDB();
      const meta = await loadWorkspaceMeta();
      if (meta) tradeStore.setWorkspaceMeta?.(meta);
      const aiStore = useAiStore.getState();
      if (aiStore.selectedProvider === 'ollama' || aiStore.providerConfig.apiKey) {
        void aiStore.testConnection();
      }
    })();
  }, []);
  return null;
}

// ─── Quiet background AI health check ───
function AutoTestConnection() {
  useEffect(() => {
    let debounceTimer: ReturnType<typeof setTimeout>;
    let periodicTimer: ReturnType<typeof setInterval>;

    const unsub = useAiStore.subscribe(() => {
      const s = useAiStore.getState();
      if (s.isLoading) return;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => void s.quietBackgroundCheck(), 2000);
    });

    periodicTimer = setInterval(() => {
      const s = useAiStore.getState();
      if (s.selectedProvider && !s.isLoading) void s.quietBackgroundCheck();
    }, 60000);

    return () => {
      clearTimeout(debounceTimer);
      clearInterval(periodicTimer);
      unsub();
    };
  }, []);
  return null;
}

// ─── Auto-save settings on change ───
function AutoSaveSettings() {
  useEffect(() => {
    const unsub = useAiStore.subscribe(() => {
      const ai = useAiStore.getState();
      const app = useAppSettingsStore.getState();
      const ui = useSettingsStore.getState();
      savePersistedSettings({
        selectedProvider: ai.selectedProvider,
        providerBaseUrl: ai.providerConfig.baseUrl,
        providerModel: ai.providerConfig.model,
        responseDepth: app.responseDepth,
        useFullContext: app.useFullContext,
        glowIntensity: ui.glowIntensity,
        rValue: ui.rValue,
        keyPersistenceMode: app.keyPersistenceMode,
      });
      const kpm = app.keyPersistenceMode;
      if (kpm !== 'memory' && ai.providerConfig.apiKey) {
        saveApiKey(ai.providerConfig.apiKey, kpm, ai.selectedProvider, ai.providerConfig.baseUrl);
      }
    });
    return unsub;
  }, []);
  return null;
}

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <HydrateStore />
    <AutoTestConnection />
    <AutoSaveSettings />
    <App />
  </React.StrictMode>,
);
