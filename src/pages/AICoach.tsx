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
        description="Local AI analysis of your trading data"
        rightSlot={
          <AiStatusBadge
            isConnected={isConnected}
            isLoading={isLoading}
            model={settings.ollamaConfig.model}
            size="md"
          />
        }
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-4)',
        }}
      >
        {/* AI Status */}
        <AiPanel title="AI Status" accent="default">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Endpoint</span>
              <span className="font-data">{settings.ollamaConfig.endpoint}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Model</span>
              <span className="font-data">{settings.ollamaConfig.model}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Status</span>
              <AiStatusBadge isConnected={isConnected} isLoading={isLoading} />
            </div>
            <p className="text-dim" style={{ fontSize: 10, marginTop: 'var(--space-2)' }}>
              All AI analysis runs locally on your machine via Ollama. No data leaves your computer.
            </p>
          </div>
        </AiPanel>

        {/* Coaching Overview */}
        <AiPanel title="Coaching Overview">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
              <div>
                <span className="text-dim" style={{ fontSize: 9, textTransform: 'uppercase' }}>Net PnL</span>
                <div className="font-data" style={{ color: metrics.totalNetPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                  {formatCurrency(metrics.totalNetPnl)}
                </div>
              </div>
              <div>
                <span className="text-dim" style={{ fontSize: 9, textTransform: 'uppercase' }}>Win Rate</span>
                <div className="font-data">{formatPercent(metrics.winRate)}</div>
              </div>
              <div>
                <span className="text-dim" style={{ fontSize: 9, textTransform: 'uppercase' }}>Sessions</span>
                <div className="font-data">{metrics.totalSessions}</div>
              </div>
              <div>
                <span className="text-dim" style={{ fontSize: 9, textTransform: 'uppercase' }}>Streak</span>
                <div
                  className="font-data"
                  style={{
                    color:
                      metrics.currentStreakType === 'win'
                        ? 'var(--color-profit)'
                        : metrics.currentStreakType === 'loss'
                          ? 'var(--color-loss)'
                          : 'var(--text-secondary)',
                  }}
                >
                  {metrics.currentStreak} {metrics.currentStreakType}
                </div>
              </div>
            </div>

            {/* Top pattern */}
            {topPatterns.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-panel)', paddingTop: 'var(--space-3)' }}>
                <span className="text-muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Biggest Leak
                </span>
                <div style={{ marginTop: 'var(--space-1)' }}>
                  <Tag
                    tone={
                      topPatterns[0]!.severity === 'critical' ? 'loss' : 'default'
                    }
                  >
                    {topPatterns[0]!.severity}
                  </Tag>
                  <span style={{ fontSize: 12, marginLeft: 'var(--space-2)', color: 'var(--text-secondary)' }}>
                    {topPatterns[0]!.name}
                  </span>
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

      {/* Pattern Narrative */}
      {patternNarrative && (
        <AiPanel title="Pattern Analysis" accent="ai">
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {patternNarrative}
          </p>
          <div style={{ marginTop: 'var(--space-3)' }}>
            <AiGenerateButton
              onClick={() => void generatePatternNarrative()}
              isLoading={isLoading}
              isOffline={!isConnected}
              label="Regenerate"
            />
          </div>
        </AiPanel>
      )}

      {patternNarrative && <div style={{ height: 'var(--space-4)' }} />}

      {/* AI Chat */}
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
          providerName={settings.ollamaConfig.isConnected || isConnected ? (providerConfig.name ?? selectedProvider) : selectedProvider}
          modelName={selectedProvider === 'ollama' ? settings.ollamaConfig.model : providerConfig.model}
          keyLoaded={!!providerConfig.apiKey}
          onGoToSettings={() => window.location.hash = '#/settings'}
        />
        {chatMessages.length > 0 && (
          <div style={{ padding: 'var(--space-2) var(--space-3)', borderTop: '1px solid var(--border-panel)' }}>
            <button className="hud-btn-ghost" onClick={clearChat} style={{ fontSize: 10 }}>
              Clear Chat
            </button>
          </div>
        )}
      </AiPanel>

      {/* AI Output Library */}
      <div style={{ height: 'var(--space-4)' }} />
      <AiPanel title="AI Output Library" accent="default">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
            <span className="text-muted" style={{ fontSize: 11 }}>
              Session commentaries: {commentaryCount}
            </span>
            <span className="text-muted" style={{ fontSize: 11 }}>
              Daily summaries: {summaryCount}
            </span>
            <span className="text-muted" style={{ fontSize: 11 }}>
              Pattern narrative: {patternNarrative ? '1' : '0'}
            </span>
          </div>
          {commentaryCount === 0 && summaryCount === 0 && !patternNarrative && (
            <p className="text-dim" style={{ fontSize: 11 }}>
              Generate AI commentary from the Journal, Calendar, or Performance pages to populate this library.
            </p>
          )}
        </div>
      </AiPanel>
    </div>
  );
}
