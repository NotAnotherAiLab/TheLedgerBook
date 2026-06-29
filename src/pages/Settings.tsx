import { useState, useRef, useCallback } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { useTradeStore } from '@/store/useTradeStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useAiStore, useAppSettingsStore } from '@/store/useAiStore';
import type { AiProviderType } from '@/ai/providers/types';
import { forgetApiKey, type KeyPersistenceMode } from '@/ai/modelCatalog';
import AiStatusBadge from '@/components/ai/AiStatusBadge';
import { getTradeCount, getSessionCount } from '@/db/queries';

export default function Settings() {
  const importTrades = useTradeStore((s) => s.importTrades);
  const clearAllData = useTradeStore((s) => s.clearAllData);
  const trades = useTradeStore((s) => s.trades);
  const sessions = useTradeStore((s) => s.sessions);
  const isLoading = useTradeStore((s) => s.isLoading);
  const lastImportedAt = useTradeStore((s) => s.lastImportedAt);

  const ollamaConfig = useSettingsStore((s) => s.ollamaConfig);
  const setOllamaConfig = useSettingsStore((s) => s.setOllamaConfig);
  const rValue = useSettingsStore((s) => s.rValue);
  const setRValue = useSettingsStore((s) => s.setRValue);
  const glowIntensity = useSettingsStore((s) => s.glowIntensity);
  const setGlowIntensity = useSettingsStore((s) => s.setGlowIntensity);

  const aiIsConnected = useAiStore((s) => s.isConnected);
  const aiIsLoading = useAiStore((s) => s.isLoading);
  const availableModels = useAiStore((s) => s.availableModels);
  const testConnection = useAiStore((s) => s.testConnection);
  const selectedProvider = useAiStore((s) => s.selectedProvider);
  const setSelectedProvider = useAiStore((s) => s.setSelectedProvider);
  const providerConfig = useAiStore((s) => s.providerConfig);
  const setProviderConfig = useAiStore((s) => s.setProviderConfig);
  const connectionError = useAiStore((s) => s.connectionError);

  const keyPersistenceMode = useAppSettingsStore((s) => s.keyPersistenceMode);
  const setKeyPersistenceMode = useAppSettingsStore((s) => s.setKeyPersistenceMode);

  const [importError, setImportError] = useState<string | null>(null);
  const [dbCounts, setDbCounts] = useState<{ trades: number; sessions: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    setImportError(null);
    try { await importTrades(file); }
    catch (err) { setImportError(err instanceof Error ? err.message : 'Failed to parse CSV'); }
  }, [importTrades]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith('.csv')) void handleFile(file);
    else setImportError('Please drop a .csv file');
  }, [handleFile]);

  const handleClear = async () => {
    if (window.confirm('Delete all imported data? This cannot be undone.')) await clearAllData();
  };

  const loadDbCounts = async () => {
    setDbCounts({ trades: await getTradeCount(), sessions: await getSessionCount() });
  };
  useState(() => { void loadDbCounts(); });

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h2 className="font-display glow-text" style={{ fontSize: 18, marginBottom: 'var(--space-6)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Settings</h2>

      {/* Data Import */}
      <div className="hud-panel" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
          <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
            <span className="hud-panel-title">Data Import</span>
          </div>
          <div onDrop={handleDrop} onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
            onClick={() => fileRef.current?.click()}
            style={{ border: `2px dashed ${dragOver ? 'var(--accent-primary)' : 'var(--border-bright)'}`, borderRadius: 'var(--radius-md)', padding: 'var(--space-8)', textAlign: 'center', cursor: 'pointer', background: dragOver ? 'var(--accent-primary-glow)' : 'var(--bg-surface)', transition: 'all 120ms ease-out' }}>
            <Upload size={32} style={{ color: dragOver ? 'var(--accent-primary)' : 'var(--text-dim)', marginBottom: 'var(--space-3)' }} />
            <p className="font-display" style={{ fontSize: 12, letterSpacing: '0.08em', color: dragOver ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
              {isLoading ? 'PARSING CSV...' : dragOver ? 'DROP TO IMPORT' : 'DROP HYPERLIQUID CSV HERE'}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 'var(--space-1)' }}>or click to browse</p>
            <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }} />
          </div>
          {trades.length > 0 && !importError && (
            <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-profit-dim)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="font-data" style={{ fontSize: 12, color: 'var(--color-profit)' }}>✓ {trades.length.toLocaleString()} trades · {sessions.length} sessions imported</span>
              <button className="hud-btn-ghost" onClick={handleClear} style={{ color: 'var(--color-loss)' }}><Trash2 size={14} /> Clear</button>
            </div>
          )}
          {importError && (
            <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-loss-dim)', color: 'var(--color-loss)', fontSize: 12, fontFamily: 'var(--font-data)' }}>
              ✕ {importError}
            </div>
          )}
          {isLoading && <div className="skeleton-shimmer" style={{ marginTop: 'var(--space-4)', height: 40, borderRadius: 'var(--radius-sm)' }} />}
        </div>
      </div>

      {/* AI Provider Configuration */}
      <div className="hud-panel" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
          <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
            <span className="hud-panel-title">AI Provider Configuration</span>
            <AiStatusBadge isConnected={aiIsConnected} isLoading={aiIsLoading} model={selectedProvider === 'ollama' ? ollamaConfig.model : providerConfig.model} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>

            {/* Provider selector */}
            <div>
              <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>Provider</label>
              <select value={selectedProvider} onChange={(e) => setSelectedProvider(e.target.value as AiProviderType)}
                style={{ width: '100%', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }}>
                <option value="ollama">Ollama (Local)</option>
                <option value="openai-compatible">OpenAI-Compatible (BYOK)</option>
              </select>
            </div>

            {/* Ollama fields */}
            {selectedProvider === 'ollama' && (
              <>
                <div>
                  <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>Endpoint</label>
                  <input type="text" value={ollamaConfig.endpoint} onChange={(e) => setOllamaConfig({ endpoint: e.target.value })}
                    style={{ width: '100%', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }} />
                </div>
                <div>
                  <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>Model</label>
                  <input type="text" value={ollamaConfig.model} onChange={(e) => setOllamaConfig({ model: e.target.value })}
                    style={{ width: '100%', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }} />
                </div>
              </>
            )}

            {/* OpenAI-compatible fields */}
            {selectedProvider === 'openai-compatible' && (
              <>
                <div>
                  <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>Base URL</label>
                  <input type="text" value={providerConfig.baseUrl} onChange={(e) => setProviderConfig({ baseUrl: e.target.value })}
                    placeholder="https://api.openai.com/v1"
                    style={{ width: '100%', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }} />
                </div>
                <div>
                  <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>Model</label>
                  <input type="text" value={providerConfig.model} onChange={(e) => setProviderConfig({ model: e.target.value })}
                    placeholder="gpt-4o-mini"
                    style={{ width: '100%', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }} />
                </div>
                <div>
                  <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>API Key</label>
                  <input type="password" value={providerConfig.apiKey ?? ''} onChange={(e) => setProviderConfig({ apiKey: e.target.value || undefined })}
                    placeholder="sk-..."
                    style={{ width: '100%', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }} />
                  <p className="text-dim" style={{ fontSize: 9, marginTop: 2 }}>
                    In-memory only — never saved. Do not use a high-privilege key. Prefer keys with spend caps.
                  </p>

                  {/* Key Persistence Mode */}
                  <div style={{ marginTop: 'var(--space-2)' }}>
                    <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>Key Persistence</label>
                    <select
                      value={keyPersistenceMode}
                      onChange={(e) => setKeyPersistenceMode(e.target.value as KeyPersistenceMode)}
                      style={{ width: '100%', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }}
                    >
                      <option value="memory">Memory only (cleared on refresh)</option>
                      <option value="session">Session only (survives tab reload)</option>
                      <option value="device">Remember on this device (30-day TTL)</option>
                    </select>
                    {providerConfig.apiKey && keyPersistenceMode !== 'memory' && (
                      <p className="text-dim" style={{ fontSize: 9, marginTop: 2, color: 'var(--color-profit)' }}>
                        Key {keyPersistenceMode === 'device' ? 'persisted on this device' : 'stored for this session'}
                      </p>
                    )}
                    {providerConfig.apiKey && (
                      <button className="hud-btn-ghost" onClick={() => { forgetApiKey(selectedProvider, providerConfig.baseUrl); setProviderConfig({ apiKey: undefined }); }}
                        style={{ fontSize: 10, marginTop: 'var(--space-1)', color: 'var(--color-loss)' }}>
                        Forget stored key
                      </button>
                    )}
                    {keyPersistenceMode === 'device' && (
                      <p className="text-dim" style={{ fontSize: 8, marginTop: 2, color: 'var(--color-warning)' }}>
                        ⚠ Device storage is convenient but less secure. Use only low-privilege keys.
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}

            <button className="hud-btn-primary" onClick={() => void testConnection()} disabled={aiIsLoading} style={{ alignSelf: 'flex-start' }}>
              {aiIsLoading ? 'Testing...' : 'Test Connection'}
            </button>

            {availableModels.length > 0 && selectedProvider === 'ollama' && (
              <div>
                <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>Available Models</label>
                <select value={ollamaConfig.model} onChange={(e) => setOllamaConfig({ model: e.target.value })}
                  style={{ width: '100%', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }}>
                  {availableModels.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            )}

            {connectionError && (
              <span style={{ fontSize: 11, color: 'var(--color-loss)' }}>✕ {connectionError}</span>
            )}
            {aiIsConnected && !connectionError && (
              <span style={{ fontSize: 12, color: 'var(--color-profit)' }}>✓ Connected</span>
            )}
          </div>
        </div>
      </div>

      {/* Trading Parameters */}
      <div className="hud-panel" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
          <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
            <span className="hud-panel-title">Trading Parameters</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>R-Value (USDC)</label>
              <input type="number" value={rValue} onChange={(e) => setRValue(Number(e.target.value))}
                style={{ width: 160, padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-surface)', border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontFamily: 'var(--font-data)', fontSize: 13, outline: 'none' }} />
            </div>
            <div>
              <label className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 4 }}>HUD Glow Intensity: {glowIntensity.toFixed(1)}</label>
              <input type="range" min="0" max="2" step="0.1" value={glowIntensity} onChange={(e) => setGlowIntensity(Number(e.target.value))} style={{ width: 200 }} />
            </div>
          </div>
        </div>
      </div>

      {/* Data Status */}
      <div className="hud-panel">
        <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
          <div className="hud-panel-header" style={{ padding: 0, marginBottom: 'var(--space-4)' }}>
            <span className="hud-panel-title">Data Status</span>
          </div>
          <div className="font-data" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', fontSize: 12 }}>
            <span className="text-muted">Total Trades</span>
            <span style={{ textAlign: 'right' }}>{(dbCounts?.trades ?? trades.length).toLocaleString()}</span>
            <span className="text-muted">Total Sessions</span>
            <span style={{ textAlign: 'right' }}>{(dbCounts?.sessions ?? sessions.length).toLocaleString()}</span>
            <span className="text-muted">Last Imported</span>
            <span style={{ textAlign: 'right' }}>{lastImportedAt ? lastImportedAt.toLocaleString() : '—'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
