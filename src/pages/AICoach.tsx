import { useEffect } from 'react';
import { useTradeStore } from '@/store/useTradeStore';
import { useAiStore, useAppSettingsStore } from '@/store/useAiStore';
import { detectPatterns } from '@/engine/patterns';
import { formatCurrency, formatPercent } from '@/utils/formatters';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import Tag from '@/components/common/Tag';
import AiPanel from '@/components/ai/AiPanel';
import AiChat from '@/components/ai/AiChat';
import AiStatusBadge from '@/components/ai/AiStatusBadge';
import AiGenerateButton from '@/components/ai/AiGenerateButton';
import CornerBrackets from '@/components/fx/CornerBrackets';
import DataSweep from '@/components/fx/DataSweep';

export default function AICoach() {
  const sessions = useTradeStore((s) => s.sessions);
  const metrics = useTradeStore((s) => s.metrics);
  const settings = useTradeStore((s) => s.settings);

  const isConnected = useAiStore((s) => s.isConnected);
  const isLoading = useAiStore((s) => s.isLoading);
  const chatMessages = useAiStore((s) => s.chatMessages);
  const patternNarrative = useAiStore((s) => s.patternNarrative);
  const sessionCommentary = useAiStore((s) => s.sessionCommentary);
  const dailySummaries = useAiStore((s) => s.dailySummaries);
  const testConnection = useAiStore((s) => s.testConnection);
  const generatePatternNarrative = useAiStore((s) => s.generatePatternNarrative);
  const sendChatMessage = useAiStore((s) => s.sendChatMessage);
  const clearChat = useAiStore((s) => s.clearChat);
  const aiError = useAiStore((s) => s.error);
  const providerConfig = useAiStore((s) => s.providerConfig);
  const selectedProvider = useAiStore((s) => s.selectedProvider);
  const connectionError = useAiStore((s) => s.connectionError);

  const depth = useAppSettingsStore((s) => s.responseDepth);
  const fullContext = useAppSettingsStore((s) => s.useFullContext);
  const setDepth = useAppSettingsStore((s) => s.setResponseDepth);
  const setFullContext = useAppSettingsStore((s) => s.setFullContext);

  useEffect(() => {
    void testConnection();
  }, [testConnection]);

  const patterns = detectPatterns(sessions);
  const topPatterns = patterns.slice(0, 3);

  const commentaryCount = Object.keys(sessionCommentary).length;
  const summaryCount = Object.keys(dailySummaries).length;

  // Library items for display
  const libraryItems: { type: string; id: string; preview: string; timestamp: string }[] = [
    ...Object.entries(sessionCommentary).map(([id, text]) => ({
      type: 'Session',
      id,
      preview: text.slice(0, 120) + (text.length > 120 ? '...' : ''),
      timestamp: id,
    })),
    ...Object.entries(dailySummaries).map(([day, text]) => ({
      type: 'Day Review',
      id: day,
      preview: text.slice(0, 120) + (text.length > 120 ? '...' : ''),
      timestamp: day,
    })),
    ...(patternNarrative ? [{
      type: 'Pattern Analysis',
      id: 'patterns',
      preview: patternNarrative.slice(0, 120) + (patternNarrative.length > 120 ? '...' : ''),
      timestamp: new Date().toISOString().slice(0, 10),
    }] : []),
  ];

  // Provider-aware status info
  const displayEndpoint = selectedProvider === 'ollama'
    ? settings.ollamaConfig.endpoint
    : providerConfig.baseUrl;
  const displayModel = selectedProvider === 'ollama'
    ? settings.ollamaConfig.model
    : providerConfig.model;
  const providerLabel = selectedProvider === 'ollama' ? 'Ollama (Local)'
    : selectedProvider === 'anthropic' ? 'Anthropic'
    : 'OpenAI-Compatible';

  const panelStyle: React.CSSProperties = {
    position: 'relative',
    overflow: 'hidden',
  };

  if (sessions.length === 0) {
    return (
      <EmptyState
        title="No Trade Data"
        description="Import a CSV to unlock AI coaching"
        actionLabel="Open Settings"
        onAction={() => window.location.hash = '#/settings'}
      />
    );
  }

  return (
    <div className="animate-panel-enter">
      <PageHeader
        title="AI Coach"
        description="Multi-provider AI analysis of your trading data"
        rightSlot={
          <AiStatusBadge
            isConnected={isConnected}
            isLoading={isLoading}
            model={displayModel}
            size="md"
          />
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
        {/* AI Status */}
        <div className="hud-panel hud-panel-fx" style={panelStyle}>
          <CornerBrackets size={6} opacity={0.12} padding={4} />
          <DataSweep active={isConnected} speed={8} />
          <AiPanel title="AI Status" accent="default">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', fontSize: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Provider</span>
                <span className="font-data">{providerLabel}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Endpoint</span>
                <span className="font-data" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayEndpoint}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Model</span>
                <span className="font-data">{displayModel}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Status</span>
                <AiStatusBadge isConnected={isConnected} isLoading={isLoading} />
              </div>
              {selectedProvider !== 'ollama' && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-muted">Key</span>
                  <span className="font-data" style={{ color: providerConfig.apiKey ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                    {providerConfig.apiKey ? 'loaded' : 'missing'}
                  </span>
                </div>
              )}
              {connectionError && (
                <div style={{ padding: 'var(--space-2)', background: 'var(--color-loss-dim)', borderRadius: 'var(--radius-sm)', fontSize: 10, color: 'var(--color-loss)' }}>
                  {connectionError}
                </div>
              )}
              <p className="text-dim" style={{ fontSize: 10, marginTop: 'var(--space-2)' }}>
                {selectedProvider === 'ollama'
                  ? 'All analysis runs locally via Ollama. No data leaves your machine.'
                  : `Requests sent to ${displayEndpoint}. API key held in memory only.`}
              </p>
            </div>
          </AiPanel>
        </div>

        {/* Coaching Overview */}
        <div className="hud-panel hud-panel-fx" style={panelStyle}>
          <CornerBrackets size={6} opacity={0.12} padding={4} />
          <AiPanel title="Coaching Overview">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
                <div>
                  <span className="text-dim" style={{ fontSize: 9, textTransform: 'uppercase' }}>Net PnL</span>
                  <div className="font-data kpi-value-glow" style={{ color: metrics.totalNetPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                    {formatCurrency(metrics.totalNetPnl)}
                  </div>
                </div>
                <div>
                  <span className="text-dim" style={{ fontSize: 9, textTransform: 'uppercase' }}>Win Rate</span>
                  <div className="font-data kpi-value-glow">{formatPercent(metrics.winRate)}</div>
                </div>
                <div>
                  <span className="text-dim" style={{ fontSize: 9, textTransform: 'uppercase' }}>Sessions</span>
                  <div className="font-data kpi-value-glow">{metrics.totalSessions}</div>
                </div>
                <div>
                  <span className="text-dim" style={{ fontSize: 9, textTransform: 'uppercase' }}>Streak</span>
                  <div className="font-data kpi-value-glow"
                    style={{ color: metrics.currentStreakType === 'win' ? 'var(--color-profit)' : metrics.currentStreakType === 'loss' ? 'var(--color-loss)' : 'var(--text-secondary)' }}>
                    {metrics.currentStreak} {metrics.currentStreakType}
                  </div>
                </div>
              </div>

              {topPatterns.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border-panel)', paddingTop: 'var(--space-3)' }}>
                  <span className="text-muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Biggest Leak</span>
                  <div style={{ marginTop: 'var(--space-1)' }}>
                    <Tag tone={topPatterns[0]!.severity === 'critical' ? 'loss' : 'default'}>{topPatterns[0]!.severity}</Tag>
                    <span style={{ fontSize: 12, marginLeft: 'var(--space-2)', color: 'var(--text-secondary)' }}>{topPatterns[0]!.name}</span>
                    <div className="font-data text-loss" style={{ fontSize: 10, marginTop: 2 }}>
                      Est. cost: {formatCurrency(topPatterns[0]!.estimatedMonthlyCost)}/mo
                    </div>
                  </div>
                </div>
              )}

              {!patternNarrative && (
                <AiGenerateButton
                  onClick={() => void generatePatternNarrative()}
                  isLoading={isLoading}
                  isOffline={!isConnected}
                  label="Explain Patterns with AI"
                />
              )}
            </div>
          </AiPanel>
        </div>
      </div>

      {/* Pattern Narrative */}
      {patternNarrative && (
        <AiPanel title="Pattern Analysis" accent="ai">
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{patternNarrative}</p>
          <div style={{ marginTop: 'var(--space-3)' }}>
            <AiGenerateButton onClick={() => void generatePatternNarrative()} isLoading={isLoading} isOffline={!isConnected} label="Regenerate" />
          </div>
        </AiPanel>
      )}

      {patternNarrative && <div style={{ height: 'var(--space-4)' }} />}

      {/* AI Chat */}
      <div className="hud-panel hud-panel-fx" style={panelStyle}>
        <DataSweep active={isConnected} speed={10} />
        <AiPanel title="AI Chat" accent="ai">
          <AiChat
            messages={chatMessages}
            onSend={(msg) => void sendChatMessage(msg)}
            isLoading={isLoading}
            isOffline={!isConnected}
            suggestions={[
              'Review my last 14 days — what are my 3 biggest behavioral leaks?',
              'Based on my metrics, what should be pinned to the top of my dashboard?',
              'Explain whether my recent performance is actually improving or just variance.',
              'What recurring mistake is costing me the most, based on my session data?',
            ]}
            responseDepth={depth}
            useFullContext={fullContext}
            onDepthChange={setDepth}
            onFullContextChange={setFullContext}
            error={aiError}
            providerName={providerLabel}
            modelName={displayModel}
            keyLoaded={!!providerConfig.apiKey}
            onGoToSettings={() => window.location.hash = '#/settings'}
          />
          {chatMessages.length > 0 && (
            <div style={{ padding: 'var(--space-2) var(--space-3)', borderTop: '1px solid var(--border-panel)', display: 'flex', gap: 'var(--space-2)' }}>
              <button className="hud-btn-ghost" onClick={clearChat} style={{ fontSize: 10 }}>Clear Chat</button>
            </div>
          )}
        </AiPanel>
      </div>

      {/* AI Output Library */}
      <div style={{ height: 'var(--space-4)' }} />
      <div className="hud-panel hud-panel-fx" style={panelStyle}>
        <CornerBrackets size={6} opacity={0.12} padding={4} />
        <AiPanel title="AI Output Library" accent="default">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
              <span className="text-muted" style={{ fontSize: 11 }}>Sessions: {commentaryCount}</span>
              <span className="text-muted" style={{ fontSize: 11 }}>Days: {summaryCount}</span>
              <span className="text-muted" style={{ fontSize: 11 }}>Patterns: {patternNarrative ? '1' : '0'}</span>
            </div>
            {libraryItems.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', maxHeight: 200, overflowY: 'auto' }}>
                {libraryItems.map((item) => (
                  <div key={item.id} className="hud-reveal" style={{
                    padding: 'var(--space-2) var(--space-3)',
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-panel)',
                    fontSize: 11,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                      <span style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {item.type}
                      </span>
                      <span className="text-dim" style={{ fontSize: 9 }}>{item.timestamp}</span>
                    </div>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.preview}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-dim" style={{ fontSize: 11 }}>
                Generate AI commentary from the Journal, Calendar, or Performance pages to populate this library.
              </p>
            )}
          </div>
        </AiPanel>
      </div>
    </div>
  );
}
