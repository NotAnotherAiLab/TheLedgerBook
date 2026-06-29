import { useState, useMemo } from 'react';
import { useTradeStore } from '@/store/useTradeStore';
import {
  computeTimeOfDayMatrix,
  computeHoldTimeScatter,
  computeStreakSeries,
  computeFeeSeries,
  computeLongShortComparison,
  computeSizePnlScatter,
  computeBestWorstHour,
  computeBestWorstWeekday,
  computeAvgHoldTime,
  computeAvgSize,
} from '@/engine/analytics';
import { detectPatterns } from '@/engine/patterns';
import { formatCurrency, formatDuration, formatPercent } from '@/utils/formatters';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import Tag from '@/components/common/Tag';
import { useAiStore } from '@/store/useAiStore';
import AiGenerateButton from '@/components/ai/AiGenerateButton';
import TimeOfDayHeatmap from '@/components/charts/TimeOfDayHeatmap';
import HoldTimeScatter from '@/components/charts/HoldTimeScatter';
import StreakAnalysisChart from '@/components/charts/StreakAnalysisChart';
import FeeAnalysisChart from '@/components/charts/FeeAnalysisChart';
import LongShortComparisonChart from '@/components/charts/LongShortComparisonChart';
import SizePnlScatter from '@/components/charts/SizePnlScatter';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Performance() {
  const sessions = useTradeStore((s) => s.sessions);
  const dailyStats = useTradeStore((s) => s.dailyStats);
  const metrics = useTradeStore((s) => s.metrics);

  // Filters
  const assets = useMemo(
    () => [...new Set(sessions.map((s) => s.asset))].sort(),
    [sessions],
  );
  const [filterAsset, setFilterAsset] = useState('');
  const [filterSide, setFilterSide] = useState<'all' | 'long' | 'short'>('all');
  const [filterOutcome, setFilterOutcome] = useState<'all' | 'win' | 'loss'>('all');

  const filteredSessions = useMemo(() => {
    let result = sessions;
    if (filterAsset) result = result.filter((s) => s.asset === filterAsset);
    if (filterSide !== 'all') result = result.filter((s) => s.side === filterSide);
    if (filterOutcome === 'win') result = result.filter((s) => s.netPnl > 0);
    if (filterOutcome === 'loss') result = result.filter((s) => s.netPnl < 0);
    return result;
  }, [sessions, filterAsset, filterSide, filterOutcome]);

  // Compute analytics from filtered sessions
  const timeOfDayCells = useMemo(
    () => computeTimeOfDayMatrix(filteredSessions),
    [filteredSessions],
  );
  const holdTimePoints = useMemo(
    () => computeHoldTimeScatter(filteredSessions),
    [filteredSessions],
  );
  const streakSegments = useMemo(
    () => computeStreakSeries(filteredSessions),
    [filteredSessions],
  );
  const feeSeries = useMemo(
    () => computeFeeSeries(dailyStats),
    [dailyStats],
  );
  const longShortRows = useMemo(
    () => computeLongShortComparison(filteredSessions),
    [filteredSessions],
  );
  const sizePnlPoints = useMemo(
    () => computeSizePnlScatter(filteredSessions),
    [filteredSessions],
  );

  // Patterns
  const patternAlerts = useMemo(
    () => detectPatterns(sessions),
    [sessions],
  );

  // Detail cards
  const bestWorstHour = useMemo(
    () => computeBestWorstHour(timeOfDayCells),
    [timeOfDayCells],
  );
  const bestWorstDay = useMemo(
    () => computeBestWorstWeekday(timeOfDayCells),
    [timeOfDayCells],
  );
  const avgWinHold = useMemo(
    () => computeAvgHoldTime(filteredSessions, 'win'),
    [filteredSessions],
  );
  const avgLossHold = useMemo(
    () => computeAvgHoldTime(filteredSessions, 'loss'),
    [filteredSessions],
  );
  const avgWinSize = useMemo(
    () => computeAvgSize(filteredSessions, 'win'),
    [filteredSessions],
  );
  const avgLossSize = useMemo(
    () => computeAvgSize(filteredSessions, 'loss'),
    [filteredSessions],
  );

  if (sessions.length === 0) {
    return (
      <EmptyState
        title="No Trade Data"
        description="Import a CSV to see performance analytics"
        actionLabel="Open Settings"
        onAction={() => window.location.hash = '#/settings'}
      />
    );
  }

  const topPatterns = patternAlerts.slice(0, 5);

  // AI
  const aiPatternNarrative = useAiStore((s) => s.patternNarrative);
  const aiIsLoading = useAiStore((s) => s.isLoading);
  const aiIsConnected = useAiStore((s) => s.isConnected);
  const generatePatternNarrative = useAiStore((s) => s.generatePatternNarrative);

  return (
    <div className="animate-panel-enter">
      <PageHeader
        title="Performance Analytics"
        description={`${filteredSessions.length} sessions analyzed`}
      />

      {/* Filter toolbar */}
      <div
        className="hud-panel"
        style={{ marginBottom: 'var(--space-4)' }}
      >
        <div
          className="hud-panel-content"
          style={{
            padding: 'var(--space-3) var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
          }}
        >
          <select
            value={filterAsset}
            onChange={(e) => setFilterAsset(e.target.value)}
            style={{
              padding: 'var(--space-1) var(--space-3)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-panel)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-data)',
              fontSize: 12,
              outline: 'none',
            }}
          >
            <option value="">All Assets</option>
            {assets.map((a) => (
              <option key={a} value={a}>{a.toUpperCase()}</option>
            ))}
          </select>

          {(['all', 'long', 'short'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterSide(s)}
              style={{
                padding: '2px 10px',
                fontSize: 11,
                fontFamily: 'var(--font-ui)',
                fontWeight: filterSide === s ? 600 : 400,
                border: `1px solid ${filterSide === s ? 'var(--accent-primary)' : 'var(--border-panel)'}`,
                borderRadius: 'var(--radius-sm)',
                background: filterSide === s ? 'var(--accent-primary-glow)' : 'transparent',
                color: filterSide === s ? 'var(--accent-primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              {s === 'all' ? 'All' : s.toUpperCase()}
            </button>
          ))}

          {(['all', 'win', 'loss'] as const).map((o) => (
            <button
              key={o}
              onClick={() => setFilterOutcome(o)}
              style={{
                padding: '2px 10px',
                fontSize: 11,
                fontFamily: 'var(--font-ui)',
                fontWeight: filterOutcome === o ? 600 : 400,
                border: `1px solid ${filterOutcome === o ? 'var(--accent-primary)' : 'var(--border-panel)'}`,
                borderRadius: 'var(--radius-sm)',
                background: filterOutcome === o ? 'var(--accent-primary-glow)' : 'transparent',
                color: filterOutcome === o ? 'var(--accent-primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              {o === 'all' ? 'All' : o === 'win' ? 'Wins' : 'Losses'}
            </button>
          ))}
        </div>
      </div>

      {/* Row 1: Time-of-Day Heatmap + Pattern Summary */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <span className="hud-panel-title" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>
              Time-of-Day Matrix
            </span>
            <TimeOfDayHeatmap cells={timeOfDayCells} />
          </div>
        </div>

        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <span className="hud-panel-title" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>
              Pattern Summary
            </span>
            {topPatterns.length === 0 ? (
              <p className="text-muted" style={{ fontSize: 12, textAlign: 'center', padding: 'var(--space-6) 0' }}>
                No behavioral patterns detected
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {topPatterns.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      padding: 'var(--space-3)',
                      background: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-sm)',
                      borderLeft: `3px solid ${
                        p.severity === 'critical'
                          ? 'var(--color-loss)'
                          : p.severity === 'warning'
                            ? '#f0a030'
                            : 'var(--accent-primary)'
                      }`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 'var(--space-1)',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          fontFamily: 'var(--font-ui)',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                        }}
                      >
                        {p.name}
                      </span>
                      <Tag
                        tone={
                          p.severity === 'critical'
                            ? 'loss'
                            : p.severity === 'warning'
                              ? 'default'
                              : 'accent'
                        }
                      >
                        {p.severity}
                      </Tag>
                    </div>
                    <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: 0 }}>
                      {p.description}
                    </p>
                    <span className="font-data text-loss" style={{ fontSize: 10 }}>
                      Est. cost: {formatCurrency(p.estimatedMonthlyCost)}/mo
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Pattern Narrative */}
        {aiPatternNarrative && (
          <div style={{ marginTop: 'var(--space-3)', padding: 'var(--space-3)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent-ai)' }}>
            <span className="text-muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-ai)' }}>AI Analysis</span>
            <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 'var(--space-1)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              {aiPatternNarrative}
            </p>
          </div>
        )}
        {!aiPatternNarrative && topPatterns.length > 0 && (
          <div style={{ marginTop: 'var(--space-3)' }}>
            <AiGenerateButton
              onClick={() => void generatePatternNarrative()}
              isLoading={aiIsLoading}
              isOffline={!aiIsConnected}
              label="Explain Patterns with AI"
            />
          </div>
        )}
      </div>

      {/* Row 2: Hold Time + Size vs PnL */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <span className="hud-panel-title" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>
              Hold Time vs PnL
            </span>
            <HoldTimeScatter points={holdTimePoints} height={260} />
          </div>
        </div>

        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <span className="hud-panel-title" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>
              Size vs PnL
            </span>
            <SizePnlScatter points={sizePnlPoints} height={260} />
          </div>
        </div>
      </div>

      {/* Row 3: Streak + Fee Analysis */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <span className="hud-panel-title" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>
              Streak Analysis
            </span>
            <StreakAnalysisChart
              segments={streakSegments}
              longestWinStreak={metrics.longestWinStreak}
              longestLossStreak={metrics.longestLossStreak}
              currentStreak={metrics.currentStreak}
              currentStreakType={metrics.currentStreakType}
              height={260}
            />
          </div>
        </div>

        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <span className="hud-panel-title" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>
              Fee Analysis
            </span>
            <FeeAnalysisChart series={feeSeries} height={260} />
          </div>
        </div>
      </div>

      {/* Row 4: Long vs Short + table */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <span className="hud-panel-title" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>
              Long vs Short PnL
            </span>
            <LongShortComparisonChart rows={longShortRows} height={260} mode="pnl" />
          </div>
        </div>

        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-5)' }}>
            <span className="hud-panel-title" style={{ display: 'block', marginBottom: 'var(--space-4)' }}>
              Long vs Short Win Rate
            </span>
            <LongShortComparisonChart rows={longShortRows} height={260} mode="wr" />
          </div>
        </div>
      </div>

      {/* Long/Short detail table */}
      <div className="hud-panel" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="hud-panel-content" style={{ padding: 'var(--space-4)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-data)', fontSize: 11 }}>
            <thead>
              <tr>
                {['Asset', 'L Sessions', 'S Sessions', 'L WR', 'S WR', 'L PnL', 'S PnL', 'Advantage'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: 'var(--space-2)',
                      textAlign: h === 'Asset' ? 'left' : 'right',
                      fontFamily: 'var(--font-ui)',
                      fontSize: 9,
                      fontWeight: 600,
                      color: 'var(--text-dim)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      borderBottom: '1px solid var(--border-panel)',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {longShortRows.filter((r) => r.longSessions + r.shortSessions >= 2).map((r) => {
                const advantage = r.longNetPnl - r.shortNetPnl;
                return (
                  <tr key={r.asset} style={{ borderBottom: '1px solid var(--border-panel)' }}>
                    <td style={{ padding: 'var(--space-2)', color: 'var(--text-primary)' }}>{r.asset.toUpperCase()}</td>
                    <td style={{ padding: 'var(--space-2)', textAlign: 'right', color: 'var(--text-secondary)' }}>{r.longSessions}</td>
                    <td style={{ padding: 'var(--space-2)', textAlign: 'right', color: 'var(--text-secondary)' }}>{r.shortSessions}</td>
                    <td style={{ padding: 'var(--space-2)', textAlign: 'right', color: r.longWinRate >= 0.5 ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                      {formatPercent(r.longWinRate)}
                    </td>
                    <td style={{ padding: 'var(--space-2)', textAlign: 'right', color: r.shortWinRate >= 0.5 ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                      {formatPercent(r.shortWinRate)}
                    </td>
                    <td style={{ padding: 'var(--space-2)', textAlign: 'right' }}>
                      <span style={{ color: r.longNetPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                        {formatCurrency(r.longNetPnl)}
                      </span>
                    </td>
                    <td style={{ padding: 'var(--space-2)', textAlign: 'right' }}>
                      <span style={{ color: r.shortNetPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                        {formatCurrency(r.shortNetPnl)}
                      </span>
                    </td>
                    <td style={{ padding: 'var(--space-2)', textAlign: 'right', fontWeight: 600 }}>
                      <span style={{ color: advantage >= 0 ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                        {advantage >= 0 ? 'L' : 'S'} {formatCurrency(Math.abs(advantage))}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 5: Supporting detail cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-4)',
        }}
      >
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Best Hour</div>
            <div className="font-data" style={{ fontSize: 13, color: 'var(--color-profit)' }}>
              {bestWorstHour.best
                ? `${String(bestWorstHour.best.hour).padStart(2, '0')}:00 (${formatCurrency(bestWorstHour.best.avgNetPnl)}/session)`
                : '—'}
            </div>
          </div>
        </div>
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Worst Hour</div>
            <div className="font-data" style={{ fontSize: 13, color: 'var(--color-loss)' }}>
              {bestWorstHour.worst
                ? `${String(bestWorstHour.worst.hour).padStart(2, '0')}:00 (${formatCurrency(bestWorstHour.worst.avgNetPnl)}/session)`
                : '—'}
            </div>
          </div>
        </div>
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Best Day</div>
            <div className="font-data" style={{ fontSize: 13, color: 'var(--color-profit)' }}>
              {bestWorstDay.best
                ? `${DAY_NAMES[bestWorstDay.best.dayOfWeek] ?? '?'} (${formatCurrency(bestWorstDay.best.avgNetPnl)}/session)`
                : '—'}
            </div>
          </div>
        </div>
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Worst Day</div>
            <div className="font-data" style={{ fontSize: 13, color: 'var(--color-loss)' }}>
              {bestWorstDay.worst
                ? `${DAY_NAMES[bestWorstDay.worst.dayOfWeek] ?? '?'} (${formatCurrency(bestWorstDay.worst.avgNetPnl)}/session)`
                : '—'}
            </div>
          </div>
        </div>
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Avg Win Hold</div>
            <div className="font-data" style={{ fontSize: 13, color: 'var(--color-profit)' }}>
              {avgWinHold > 0 ? formatDuration(avgWinHold) : '—'}
            </div>
          </div>
        </div>
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Avg Loss Hold</div>
            <div className="font-data" style={{ fontSize: 13, color: 'var(--color-loss)' }}>
              {avgLossHold > 0 ? formatDuration(avgLossHold) : '—'}
            </div>
          </div>
        </div>
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Avg Win Size</div>
            <div className="font-data text-profit" style={{ fontSize: 13 }}>
              {avgWinSize > 0 ? avgWinSize.toFixed(3) : '—'}
            </div>
          </div>
        </div>
        <div className="hud-panel">
          <div className="hud-panel-content" style={{ padding: 'var(--space-3)', textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: 'var(--text-dim)', textTransform: 'uppercase' }}>Avg Loss Size</div>
            <div className="font-data text-loss" style={{ fontSize: 13 }}>
              {avgLossSize > 0 ? avgLossSize.toFixed(3) : '—'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
