import { useMemo, useState } from 'react';
import { useTradeStore } from '@/store/useTradeStore';
import { formatCurrency, formatPercent } from '@/utils/formatters';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import Tag from '@/components/common/Tag';
import { useAiStore } from '@/store/useAiStore';
import AiGenerateButton from '@/components/ai/AiGenerateButton';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Calendar() {
  const dailyStats = useTradeStore((s) => s.dailyStats);
  const selectedDay = useTradeStore((s) => s.selectedDay);
  const setSelectedDay = useTradeStore((s) => s.setSelectedDay);
  const getSessionsForDay = useTradeStore((s) => s.getSessionsForDay);

  const aiDailySummaries = useAiStore((s) => s.dailySummaries);
  const aiIsLoading = useAiStore((s) => s.isLoading);
  const aiIsConnected = useAiStore((s) => s.isConnected);
  const generateDailySummary = useAiStore((s) => s.generateDailySummary);

  const [viewMonth, setViewMonth] = useState(() => {
    if (dailyStats.length > 0) {
      const d = dailyStats[dailyStats.length - 1]!;
      return new Date(d.date + 'T00:00:00');
    }
    return new Date();
  });

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();

  // Build month grid
  const { weeks, dayMap } = useMemo(() => {
    const map = new Map<string, typeof dailyStats[number]>();
    for (const s of dailyStats) map.set(s.date, s);

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDow = firstDay.getDay();

    const weeksArr: (typeof dailyStats[number] | null)[][] = [];
    let week: (typeof dailyStats[number] | null)[] = [];

    // Pad leading empty days
    for (let i = 0; i < startDow; i++) week.push(null);

    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      week.push(map.get(dateStr) ?? null);

      if (week.length === 7) {
        weeksArr.push(week);
        week = [];
      }
    }
    if (week.length > 0) weeksArr.push(week);

    return { weeks: weeksArr, dayMap: map };
  }, [year, month, dailyStats]);

  const dayData = useMemo(() => {
    if (!selectedDay) return null;
    const stats = dayMap.get(selectedDay);
    const sessions = getSessionsForDay(selectedDay);
    return { stats, sessions };
  }, [selectedDay, dayMap, getSessionsForDay]);

  const prevMonth = () => setViewMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setViewMonth(new Date(year, month + 1, 1));

  if (dailyStats.length === 0) {
    return (
      <EmptyState title="No Calendar Data" description="Import a CSV to see your daily trade history"
        actionLabel="Open Settings" onAction={() => window.location.hash = '#/settings'} />
    );
  }

  return (
    <div className="animate-panel-enter">
      <PageHeader title="Calendar" description="Daily performance breakdown" />

      <div style={{ display: 'grid', gridTemplateColumns: selectedDay ? '1fr 360px' : '1fr', gap: 'var(--space-4)' }}>
        <div>
          {/* Month navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <button className="hud-btn-ghost" onClick={prevMonth} style={{ fontSize: 14 }}>‹</button>
            <h3 className="font-display" style={{ fontSize: 16, letterSpacing: '0.06em', margin: 0, color: 'var(--text-primary)' }}>
              {MONTHS[month]} {year}
            </h3>
            <button className="hud-btn-ghost" onClick={nextMonth} style={{ fontSize: 14 }}>›</button>
          </div>

          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 2 }}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} style={{ textAlign: 'center', fontSize: 10, fontFamily: 'var(--font-ui)', color: 'var(--text-dim)', padding: 'var(--space-1)' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Month grid */}
          <div className="hud-panel" style={{ overflow: 'hidden' }}>
            <div className="hud-panel-content">
              {weeks.map((week, wi) => (
                <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: wi < weeks.length - 1 ? '1px solid var(--border-panel)' : 'none' }}>
                  {week.map((day, di) => {
                    if (!day) {
                      return <div key={di} style={{ minHeight: 80, background: 'var(--bg-void)', opacity: 0.3 }} />;
                    }
                    const isSelected = day.date === selectedDay;
                    const pnlColor = day.netPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)';
                    return (
                      <div
                        key={di}
                        onClick={() => setSelectedDay(isSelected ? null : day.date)}
                        style={{
                          minHeight: 80,
                          padding: 'var(--space-2)',
                          cursor: 'pointer',
                          background: isSelected ? 'var(--accent-primary-glow)' : 'transparent',
                          border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--border-panel)',
                          transition: 'background 80ms ease-out',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span style={{ fontSize: 11, fontFamily: 'var(--font-data)', color: 'var(--text-secondary)', fontWeight: isSelected ? 600 : 400 }}>
                          {new Date(day.date + 'T00:00:00').getDate()}
                        </span>
                        {day.sessionCount > 0 && (
                          <div>
                            <div className="font-data" style={{ fontSize: 11, fontWeight: 600, color: pnlColor }}>
                              {formatCurrency(day.netPnl)}
                            </div>
                            <div style={{ fontSize: 9, color: 'var(--text-dim)' }}>
                              {day.sessionCount} session{day.sessionCount !== 1 ? 's' : ''}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Day detail panel */}
        {dayData && (
          <div className="hud-panel" style={{ alignSelf: 'start', position: 'sticky', top: 'var(--space-6)' }}>
            <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                <span className="hud-panel-title">{selectedDay ?? ''}</span>
                <button className="hud-btn-ghost" onClick={() => setSelectedDay(null)} style={{ fontSize: 16, padding: 0 }}>✕</button>
              </div>

              {dayData.stats && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', fontSize: 12, marginBottom: 'var(--space-4)' }}>
                  <div><span className="text-muted">Net PnL: </span><span className="font-data" style={{ color: dayData.stats.netPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)' }}>{formatCurrency(dayData.stats.netPnl)}</span></div>
                  <div><span className="text-muted">Gross PnL: </span><span className="font-data">{formatCurrency(dayData.stats.grossPnl)}</span></div>
                  <div><span className="text-muted">Fees: </span><span className="font-data text-loss">{formatCurrency(dayData.stats.fees)}</span></div>
                  <div><span className="text-muted">Sessions: </span><span className="font-data">{dayData.stats.sessionCount} ({dayData.stats.winCount}W / {dayData.stats.lossCount}L)</span></div>
                  <div><span className="text-muted">WR: </span><span className="font-data">{formatPercent(dayData.stats.winRate)}</span></div>
                </div>
              )}

              <div style={{ marginBottom: 'var(--space-4)', borderTop: '1px solid var(--border-panel)', paddingTop: 'var(--space-3)' }}>
                {selectedDay && aiDailySummaries[selectedDay] ? (
                  <div>
                    <span className="text-muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>AI Day Review</span>
                    <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 'var(--space-1)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{aiDailySummaries[selectedDay]}</p>
                  </div>
                ) : (
                  <AiGenerateButton onClick={() => selectedDay && void generateDailySummary(selectedDay)} isLoading={aiIsLoading} isOffline={!aiIsConnected} label="Generate AI Day Review" />
                )}
              </div>

              <div>
                <span className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 'var(--space-3)' }}>Sessions</span>
                {dayData.sessions.map((s) => (
                  <div key={s.sessionId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-2) 0', borderBottom: '1px solid var(--border-panel)', fontSize: 11 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span className="font-data">{s.asset.toUpperCase()}</span>
                      <Tag tone={s.side === 'long' ? 'profit' : 'loss'}>{s.side}</Tag>
                    </div>
                    <span className="font-data" style={{ color: s.netPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)' }}>{formatCurrency(s.netPnl)}</span>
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
