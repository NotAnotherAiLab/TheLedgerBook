import type {
  TradeSession,
  DailyStats,
  PatternAlert,
  PortfolioMetrics,
  AssetStats,
} from '@/types';
import { formatCurrency, formatDuration, formatPercent } from '@/utils/formatters';
import type {
  SessionCommentaryInput,
  DailySummaryInput,
  PatternExplanationInput,
  AiChatInput,
} from './prompts';

export function serializeSessionForAi(
  session: TradeSession,
  priorResult: string,
  currentStreak: string,
): SessionCommentaryInput {
  return {
    asset: session.asset.toUpperCase(),
    side: session.side,
    duration: formatDuration(session.duration),
    entryPrice: session.openPrice.toFixed(2),
    exitPrice: session.closePrice.toFixed(2),
    size: session.size.toFixed(3),
    netPnl: formatCurrency(session.netPnl),
    fees: formatCurrency(session.totalFees),
    rMultiple: session.rMultiple.toFixed(1),
    mfe: formatCurrency(session.maxFavorableExcursion),
    mae: formatCurrency(session.maxAdverseExcursion),
    priorResult,
    currentStreak,
  };
}

export function serializeDailyStatsForAi(
  day: DailyStats,
  sessions: TradeSession[],
): DailySummaryInput {
  const assets = [...new Set(sessions.map((s) => s.asset))]
    .map((a) => a.toUpperCase())
    .join(', ');
  const longs = sessions.filter((s) => s.side === 'long');
  const shorts = sessions.filter((s) => s.side === 'short');
  const longWR =
    longs.length > 0
      ? longs.filter((s) => s.netPnl > 0).length / longs.length
      : 0;
  const shortWR =
    shorts.length > 0
      ? shorts.filter((s) => s.netPnl > 0).length / shorts.length
      : 0;

  return {
    date: day.date,
    sessionCount: day.sessionCount,
    winRate: formatPercent(day.winRate),
    netPnl: formatCurrency(day.netPnl),
    bestSession: formatCurrency(day.bestSession),
    worstSession: formatCurrency(day.worstSession),
    assets,
    longs: `${longs.length} (${formatPercent(longWR)} WR)`,
    shorts: `${shorts.length} (${formatPercent(shortWR)} WR)`,
    fees: formatCurrency(day.fees),
  };
}

export function serializePatternsForAi(
  patterns: PatternAlert[],
  metrics: PortfolioMetrics,
): PatternExplanationInput {
  return {
    patterns: patterns.slice(0, 5).map((p) => ({
      name: p.name,
      severity: p.severity,
      description: p.description,
      estimatedMonthlyCost: formatCurrency(p.estimatedMonthlyCost),
    })),
    totalNetPnl: formatCurrency(metrics.totalNetPnl),
    winRate: formatPercent(metrics.winRate),
    totalSessions: metrics.totalSessions,
    totalFees: formatCurrency(metrics.totalFees),
  };
}

export function serializeChatContext(params: {
  metrics: PortfolioMetrics | null;
  assetStats: Record<string, AssetStats>;
  sessions: TradeSession[];
  patterns: PatternAlert[];
}): AiChatInput {
  const { metrics, assetStats, sessions, patterns } = params;

  const metricsSummary = metrics
    ? [
        `Net PnL: ${formatCurrency(metrics.totalNetPnl)}`,
        `Win Rate: ${formatPercent(metrics.winRate)}`,
        `Sessions: ${metrics.totalSessions} (${metrics.winningSessions}W / ${metrics.losingSessions}L)`,
        `Profit Factor: ${metrics.profitFactor.toFixed(2)}`,
        `Max Drawdown: ${formatCurrency(metrics.maxDrawdown)}`,
        `Fees: ${formatCurrency(metrics.totalFees)}`,
        `Streak: ${metrics.currentStreak} ${metrics.currentStreakType}s`,
      ].join(' | ')
    : 'No data loaded';

  // Top 10 assets by PnL
  const topAssets = Object.entries(assetStats)
    .sort(([, a], [, b]) => b.totalNetPnl - a.totalNetPnl)
    .slice(0, 10)
    .map(
      ([a, s]) =>
        `${a.toUpperCase()}: ${formatCurrency(s.totalNetPnl)} (${s.totalSessions} sessions, ${formatPercent(s.winRate)} WR)`,
    )
    .join('\n');

  // Top 5 patterns
  const topPatterns =
    patterns.length > 0
      ? patterns
          .slice(0, 5)
          .map((p) => `${p.name} [${p.severity}]: ${p.description}`)
          .join('\n')
      : 'No patterns detected';

  // Recent 20 sessions (compressed)
  const recentSessions = sessions
    .filter((s) => s.closeTime !== null)
    .sort((a, b) => b.openTime.getTime() - a.openTime.getTime())
    .slice(0, 20)
    .map(
      (s) =>
        `${s.openTime.toISOString().slice(0, 10)} ${s.asset.toUpperCase()} ${s.side} ${s.netPnl >= 0 ? '+' : ''}${formatCurrency(s.netPnl)}`,
    )
    .join('\n');

  return { metricsSummary, topAssets, recentSessions, topPatterns };
}
