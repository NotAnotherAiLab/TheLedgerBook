import type { TradeSession, PortfolioMetrics, AssetStats, DailyStats, PatternAlert } from '@/types';
import { formatCurrency, formatPercent, formatDuration } from '@/utils/formatters';

// ─── Page-level context builders ───

export function buildDashboardContext(
  metrics: PortfolioMetrics,
  sessions: TradeSession[],
  patterns: PatternAlert[],
): string {
  const recent = sessions
    .filter((s) => s.closeTime !== null)
    .slice(-5)
    .map((s) => `${s.asset} ${s.side} ${formatCurrency(s.netPnl)}`);

  const topAsset = Object.entries(metrics.assetBreakdown)
    .sort(([, a], [, b]) => b.totalNetPnl - a.totalNetPnl)[0];

  return [
    `Dashboard: Net PnL ${formatCurrency(metrics.totalNetPnl)} | WR ${formatPercent(metrics.winRate)} | PF ${metrics.profitFactor.toFixed(2)}`,
    `Drawdown: ${formatCurrency(metrics.maxDrawdown)} | Streak: ${metrics.currentStreak} ${metrics.currentStreakType}s`,
    topAsset ? `Best asset: ${topAsset[0]} (${formatCurrency(topAsset[1].totalNetPnl)})` : '',
    patterns.length > 0
      ? `Top pattern: ${patterns[0]!.name} [${patterns[0]!.severity}]`
      : 'No patterns detected',
    `Recent: ${recent.join(', ')}`,
  ].filter(Boolean).join('\n');
}

export function buildPerformanceContext(
  metrics: PortfolioMetrics,
  patterns: PatternAlert[],
  bestHour: string,
  worstHour: string,
): string {
  return [
    `Performance: WR ${formatPercent(metrics.winRate)} | PF ${metrics.profitFactor.toFixed(2)}`,
    `Fees: ${formatCurrency(metrics.totalFees)} | Fee/Gross: ${metrics.totalGrossPnl > 0 ? ((metrics.totalFees / metrics.totalGrossPnl) * 100).toFixed(1) : '0'}%`,
    `Long WR: ${formatPercent(metrics.assetBreakdown['']?.longWR ?? 0)} | Short WR: ${formatPercent(metrics.assetBreakdown['']?.shortWR ?? 0)}`,
    bestHour ? `Best hour: ${bestHour}` : '',
    worstHour ? `Worst hour: ${worstHour}` : '',
    `Longest win streak: ${metrics.longestWinStreak} | Longest loss: ${metrics.longestLossStreak}`,
    patterns.map((p) => `${p.name} [${p.severity}]: ${p.description}`).join('; '),
  ].filter(Boolean).join('\n');
}

export function buildAssetContext(
  asset: string,
  stats: AssetStats,
  sessions: TradeSession[],
): string {
  const recentSessions = sessions
    .filter((s) => s.closeTime !== null)
    .slice(-5)
    .map((s) => `${s.side} ${formatCurrency(s.netPnl)} (${formatDuration(s.duration)})`);

  return [
    `Asset: ${asset} | PnL: ${formatCurrency(stats.totalNetPnl)} | Sessions: ${stats.totalSessions}`,
    `WR: ${formatPercent(stats.winRate)} | PF: ${stats.profitFactor.toFixed(2)}`,
    `Long: ${stats.longSessions}s, WR ${formatPercent(stats.longWR)} | Short: ${stats.shortSessions}s, WR ${formatPercent(stats.shortWR)}`,
    `Recent: ${recentSessions.join(', ')}`,
  ].join('\n');
}

export function buildJournalContext(
  filteredCount: number,
  totalCount: number,
  assetFilter: string,
  sideFilter: string,
): string {
  return [
    `Journal: ${filteredCount}/${totalCount} sessions visible`,
    assetFilter ? `Filtered to: ${assetFilter}` : 'All assets',
    sideFilter !== 'all' ? `Side: ${sideFilter}` : '',
  ].filter(Boolean).join(' | ');
}

export function buildCalendarContext(
  day: string,
  dayStats: DailyStats | undefined,
  sessions: TradeSession[],
): string {
  if (!dayStats) return `Calendar: ${day} — no data`;
  return [
    `Calendar: ${day} | Net PnL: ${formatCurrency(dayStats.netPnl)}`,
    `${dayStats.sessionCount} sessions (${dayStats.winCount}W/${dayStats.lossCount}L) | WR ${formatPercent(dayStats.winRate)}`,
    `Best: ${formatCurrency(dayStats.bestSession)} | Worst: ${formatCurrency(dayStats.worstSession)}`,
    `Fees: ${formatCurrency(dayStats.fees)}`,
    sessions.length > 0
      ? `Sessions: ${sessions.map((s) => `${s.asset} ${s.side} ${formatCurrency(s.netPnl)}`).join(', ')}`
      : '',
  ].filter(Boolean).join('\n');
}

export function buildSessionFocusContext(session: TradeSession): string {
  return [
    `Session: ${session.asset} ${session.side}`,
    `Entry: $${session.openPrice.toFixed(2)} | Exit: $${session.closePrice.toFixed(2)}`,
    `PnL: ${formatCurrency(session.netPnl)} | Fees: ${formatCurrency(session.totalFees)}`,
    `Duration: ${formatDuration(session.duration)} | R: ${session.rMultiple.toFixed(1)}x`,
    `MFE: ${formatCurrency(session.maxFavorableExcursion)} | MAE: ${formatCurrency(session.maxAdverseExcursion)}`,
    `Fills: ${session.trades.length}`,
  ].join('\n');
}

// ─── App structure context for UX advisory mode ───

export function buildAppStructureContext(): string {
  return [
    'App pages: Dashboard (KPIs, equity, drawdown, heatmap, recent sessions),',
    'Performance (time-of-day, hold-time, streak, fee, L/S analysis, patterns),',
    'Assets (per-asset stats, equity curve, L/S comparison, monthly PnL),',
    'Journal (filterable sessions table, raw trades, AI commentary, tags/notes),',
    'Calendar (month grid, day detail, AI day review),',
    'AI Coach (chat, commentary, daily summaries, pattern explanation),',
    'Settings (CSV import, provider config, R-value, glow).',
    'Features: 7 pattern detectors, CSV export, keyboard shortcuts, session tagging.',
    'Not yet: real-time monitoring, backtesting, multi-timeframe, desktop app.',
  ].join(' ');
}

// ─── Global context (always sent) ───

export function buildGlobalContext(
  metrics: PortfolioMetrics,
  assetStats: Record<string, AssetStats>,
  patterns: PatternAlert[],
  sessions: TradeSession[],
): string {
  const topAssets = Object.entries(assetStats)
    .sort(([, a], [, b]) => b.totalNetPnl - a.totalNetPnl)
    .slice(0, 8)
    .map(([a, s]) => `${a}: ${formatCurrency(s.totalNetPnl)} (${s.totalSessions}s, ${formatPercent(s.winRate)})`);

  const recentSessions = sessions
    .filter((s) => s.closeTime !== null)
    .sort((a, b) => b.openTime.getTime() - a.openTime.getTime())
    .slice(0, 20)
    .map((s) => `${s.openTime.toISOString().slice(0, 10)} ${s.asset} ${s.side} ${formatCurrency(s.netPnl)}`);

  const topPatterns = patterns.slice(0, 5).map((p) => `${p.name} [${p.severity}]`);

  return [
    `Portfolio: Net PnL ${formatCurrency(metrics.totalNetPnl)} | WR ${formatPercent(metrics.winRate)} | PF ${metrics.profitFactor.toFixed(2)} | ${metrics.totalSessions} sessions`,
    `Max DD: ${formatCurrency(metrics.maxDrawdown)} | Fees: ${formatCurrency(metrics.totalFees)}`,
    `Streak: ${metrics.currentStreak} ${metrics.currentStreakType}s | Longest W: ${metrics.longestWinStreak} | Longest L: ${metrics.longestLossStreak}`,
    `Top assets: ${topAssets.join(' | ')}`,
    topPatterns.length > 0 ? `Patterns: ${topPatterns.join(', ')}` : '',
    `Recent sessions: ${recentSessions.join('\n')}`,
  ].filter(Boolean).join('\n');
}
