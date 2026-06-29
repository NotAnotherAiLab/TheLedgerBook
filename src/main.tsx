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
      // Restore persisted safe settings
      const persisted = await loadPersistedSettings();
      if (persisted) {
        // Restore AI provider config
        const aiStore = useAiStore.getState();
        aiStore.setProviderConfig({
          baseUrl: persisted.providerBaseUrl,
          model: persisted.providerModel,
        });
        if (persisted.selectedProvider) {
          aiStore.setSelectedProvider(persisted.selectedProvider as Parameters<typeof aiStore.setSelectedProvider>[0]);
        }

        // Restore app settings
        useAppSettingsStore.getState().setResponseDepth(persisted.responseDepth);
        useAppSettingsStore.getState().setFullContext(persisted.useFullContext);

        // Restore API key based on persistence mode
        const keyMode = persisted.keyPersistenceMode as 'memory' | 'session' | 'device' ?? 'memory';
        useAppSettingsStore.getState().setKeyPersistenceMode(keyMode);

        if (keyMode === 'session' || keyMode === 'device') {
          const savedKey = loadApiKey(keyMode, persisted.selectedProvider, persisted.providerBaseUrl);
          if (savedKey) {
            aiStore.setProviderConfig({ apiKey: savedKey });
          }
        }

        // Restore UI settings
        useSettingsStore.getState().setGlowIntensity(persisted.glowIntensity);
        useSettingsStore.getState().setRValue(persisted.rValue);
      }

      // Load workspace data from IndexedDB
      const tradeStore = useTradeStore.getState();
      await tradeStore.loadFromDB();

      // Restore workspace metadata
      const meta = await loadWorkspaceMeta();
      if (meta) {
        tradeStore.setWorkspaceMeta?.(meta);
      }

      // Auto-test connection after restore
      const aiStore = useAiStore.getState();
      if (aiStore.selectedProvider === 'ollama' || aiStore.providerConfig.apiKey) {
        // Don't await — let it run in background
        void aiStore.testConnection();
      }
    })();
  }, []);
  return null;
}

// ─── Auto-test AI connection on provider config changes ───
function AutoTestConnection() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const unsub = useAiStore.subscribe(() => {
      const s = useAiStore.getState();
      if (s.isLoading) return;
      // Debounce: only test after 800ms of no changes
      clearTimeout(timer);
      timer = setTimeout(() => {
        void s.testConnection();
      }, 800);
    });
    return () => {
      clearTimeout(timer);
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

      // Auto-save API key if mode allows it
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
