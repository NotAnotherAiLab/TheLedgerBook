import { useMemo } from 'react';
import { useTradeStore } from '@/store/useTradeStore';
import { formatCurrency, formatPercent } from '@/utils/formatters';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import Tag from '@/components/common/Tag';
import { useAiStore } from '@/store/useAiStore';
import AiGenerateButton from '@/components/ai/AiGenerateButton';

export default function Calendar() {
  const dailyStats = useTradeStore((s) => s.dailyStats);
  const selectedDay = useTradeStore((s) => s.selectedDay);
  const setSelectedDay = useTradeStore((s) => s.setSelectedDay);
  const getSessionsForDay = useTradeStore((s) => s.getSessionsForDay);

  const aiDailySummaries = useAiStore((s) => s.dailySummaries);
  const aiIsLoading = useAiStore((s) => s.isLoading);
  const aiIsConnected = useAiStore((s) => s.isConnected);
  const generateDailySummary = useAiStore((s) => s.generateDailySummary);

  const dayData = useMemo(() => {
    if (!selectedDay) return null;
    const stats = dailyStats.find((d) => d.date === selectedDay);
    const daySessions = getSessionsForDay(selectedDay);
    return { stats, sessions: daySessions };
  }, [selectedDay, dailyStats, getSessionsForDay]);

  // Sorted by date desc
  const sortedDays = useMemo(
    () => [...dailyStats].sort((a, b) => b.date.localeCompare(a.date)),
    [dailyStats],
  );

  if (dailyStats.length === 0) {
    return (
      <EmptyState
        title="No Calendar Data"
        description="Import a CSV to see your daily trade history"
        actionLabel="Open Settings"
        onAction={() => window.location.hash = '#/settings'}
      />
    );
  }

  return (
    <div className="animate-panel-enter">
      <PageHeader title="Calendar" description="Daily performance breakdown" />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: selectedDay ? '1fr 360px' : '1fr',
          gap: 'var(--space-4)',
        }}
      >
        {/* Day list */}
        <div>
          {sortedDays.map((day) => (
            <div
              key={day.date}
              className="hud-panel"
              onClick={() =>
                setSelectedDay(
                  selectedDay === day.date ? null : day.date,
                )
              }
              style={{
                marginBottom: 'var(--space-2)',
                cursor: 'pointer',
                transition: 'border-color 120ms ease-out',
                borderColor:
                  selectedDay === day.date
                    ? 'var(--accent-primary)'
                    : undefined,
              }}
            >
              <div
                className="hud-panel-content"
                style={{
                  padding: 'var(--space-3) var(--space-4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <span
                    className="font-data"
                    style={{
                      fontSize: 13,
                      color: 'var(--text-primary)',
                      minWidth: 100,
                    }}
                  >
                    {new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <span
                    className="font-data"
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color:
                        day.netPnl >= 0
                          ? 'var(--color-profit)'
                          : 'var(--color-loss)',
                      minWidth: 80,
                    }}
                  >
                    {formatCurrency(day.netPnl)}
                  </span>
                  <span className="text-muted" style={{ fontSize: 11 }}>
                    {day.sessionCount} sessions · WR {formatPercent(day.winRate)}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                  <span className="font-data" style={{ fontSize: 11, color: 'var(--color-profit)' }}>
                    +{formatCurrency(day.bestSession)}
                  </span>
                  <span className="font-data" style={{ fontSize: 11, color: 'var(--color-loss)' }}>
                    {formatCurrency(day.worstSession)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Day detail panel */}
        {dayData && (
          <div className="hud-panel" style={{ alignSelf: 'start', position: 'sticky', top: 'var(--space-6)' }}>
            <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                <span className="hud-panel-title">
                  {selectedDay ?? ''}
                </span>
                <button
                  className="hud-btn-ghost"
                  onClick={() => setSelectedDay(null)}
                  style={{ fontSize: 16, padding: 0 }}
                >
                  ✕
                </button>
              </div>

              {dayData.stats && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 'var(--space-3)',
                    fontSize: 12,
                    marginBottom: 'var(--space-4)',
                  }}
                >
                  <div>
                    <span className="text-muted">Net PnL: </span>
                    <span
                      className="font-data"
                      style={{
                        color:
                          dayData.stats.netPnl >= 0
                            ? 'var(--color-profit)'
                            : 'var(--color-loss)',
                      }}
                    >
                      {formatCurrency(dayData.stats.netPnl)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted">Gross PnL: </span>
                    <span className="font-data">{formatCurrency(dayData.stats.grossPnl)}</span>
                  </div>
                  <div>
                    <span className="text-muted">Fees: </span>
                    <span className="font-data text-loss">{formatCurrency(dayData.stats.fees)}</span>
                  </div>
                  <div>
                    <span className="text-muted">Sessions: </span>
                    <span className="font-data">
                      {dayData.stats.sessionCount} ({dayData.stats.winCount}W / {dayData.stats.lossCount}L)
                    </span>
                  </div>
                  <div>
                    <span className="text-muted">WR: </span>
                    <span className="font-data">{formatPercent(dayData.stats.winRate)}</span>
                  </div>
                </div>
              )}

              {/* AI Daily Summary */}
              <div style={{ marginBottom: 'var(--space-4)', borderTop: '1px solid var(--border-panel)', paddingTop: 'var(--space-3)' }}>
                {selectedDay && aiDailySummaries[selectedDay] ? (
                  <div>
                    <span className="text-muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>AI Day Review</span>
                    <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 'var(--space-1)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                      {aiDailySummaries[selectedDay]}
                    </p>
                  </div>
                ) : (
                  <AiGenerateButton
                    onClick={() => selectedDay && void generateDailySummary(selectedDay)}
                    isLoading={aiIsLoading}
                    isOffline={!aiIsConnected}
                    label="Generate AI Day Review"
                  />
                )}
              </div>

              {/* Sessions list */}
              <div>
                <span
                  className="text-muted"
                  style={{
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    display: 'block',
                    marginBottom: 'var(--space-3)',
                  }}
                >
                  Sessions
                </span>
                {dayData.sessions.map((s) => (
                  <div
                    key={s.sessionId}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 'var(--space-2) 0',
                      borderBottom: '1px solid var(--border-panel)',
                      fontSize: 11,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span className="font-data">{s.asset.toUpperCase()}</span>
                      <Tag tone={s.side === 'long' ? 'profit' : 'loss'}>{s.side}</Tag>
                    </div>
                    <span
                      className="font-data"
                      style={{
                        color:
                          s.netPnl >= 0
                            ? 'var(--color-profit)'
                            : 'var(--color-loss)',
                      }}
                    >
                      {formatCurrency(s.netPnl)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
