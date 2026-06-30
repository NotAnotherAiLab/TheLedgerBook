import type {
  TradeSession,
  PortfolioMetrics,
  AssetStats,
  DailyStats,
} from '@/types';
import { computeDrawdown, computeSharpe, computeSortino } from './risk';

export function computePortfolioMetrics(
  sessions: TradeSession[],
): PortfolioMetrics {
  const closed = sessions.filter((s) => s.closeTime !== null);
  const totalSessions = closed.length;
  const winningSessions = closed.filter((s) => s.netPnl > 0).length;
  const losingSessions = closed.filter((s) => s.netPnl < 0).length;
  const winRate = totalSessions > 0 ? winningSessions / totalSessions : 0;

  const totalNetPnl = sessions.reduce((sum, s) => sum + s.netPnl, 0);
  const totalGrossPnl = sessions.reduce((sum, s) => sum + s.grossPnl, 0);
  const totalFees = sessions.reduce((sum, s) => sum + s.totalFees, 0);

  // Profit factor
  const grossProfit = closed
    .filter((s) => s.netPnl > 0)
    .reduce((sum, s) => sum + s.netPnl, 0);
  const grossLoss = Math.abs(
    closed
      .filter((s) => s.netPnl < 0)
      .reduce((sum, s) => sum + s.netPnl, 0),
  );
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : 0;

  const winners = closed.filter((s) => s.netPnl > 0);
  const losers = closed.filter((s) => s.netPnl < 0);
  const avgWin = winners.length > 0
    ? winners.reduce((sum, s) => sum + s.netPnl, 0) / winners.length
    : 0;
  const avgLoss = losers.length > 0
    ? Math.abs(losers.reduce((sum, s) => sum + s.netPnl, 0)) / losers.length
    : 0;
  const avgWinLossRatio = avgLoss > 0 ? avgWin / avgLoss : 0;

  const expectancy = winRate * avgWin - (1 - winRate) * avgLoss;

  // Streaks
  let longestWinStreak = 0;
  let longestLossStreak = 0;
  let currentStreak = 0;
  let currentStreakType: 'win' | 'loss' | 'none' = 'none';

  const chronological = [...closed].sort(
    (a, b) => a.openTime.getTime() - b.openTime.getTime(),
  );

  for (const s of chronological) {
    if (s.netPnl > 0) {
      if (currentStreakType === 'win') {
        currentStreak++;
      } else {
        currentStreak = 1;
        currentStreakType = 'win';
      }
      if (currentStreak > longestWinStreak) longestWinStreak = currentStreak;
    } else {
      if (currentStreakType === 'loss') {
        currentStreak++;
      } else {
        currentStreak = 1;
        currentStreakType = 'loss';
      }
      if (currentStreak > longestLossStreak) longestLossStreak = currentStreak;
    }
  }

  // Equity curve and drawdown — use ALL sessions (open sessions have realized PnL too)
  const allSorted = [...sessions].sort(
    (a, b) => a.openTime.getTime() - b.openTime.getTime(),
  );
  const dailyMap = new Map<string, number>();
  for (const s of allSorted) {
    const date = s.openTime.toISOString().slice(0, 10);
    dailyMap.set(date, (dailyMap.get(date) ?? 0) + s.netPnl);
  }

  const sortedDates = [...dailyMap.keys()].sort();
  let cumulative = 0;
  const equityCurve: { date: string; value: number }[] = [];
  const dailyPnL: { date: string; value: number }[] = [];
  for (const date of sortedDates) {
    const pnl = dailyMap.get(date) ?? 0;
    cumulative += pnl;
    equityCurve.push({ date, value: cumulative });
    dailyPnL.push({ date, value: pnl });
  }

  const values = equityCurve.map((e) => e.value);
  const ddResult = computeDrawdown(values);
  const runningDrawdown = equityCurve.map((e, i) => ({
    date: e.date,
    value: ddResult.runningDrawdown[i] ?? 0,
  }));

  const dailyReturns = dailyPnL.map((d) => d.value);
  const sharpeRatio = computeSharpe(dailyReturns);
  const sortinoRatio = computeSortino(dailyReturns);
  const calmarRatio = ddResult.maxDrawdown > 0
    ? (cumulative / sortedDates.length * 365) / ddResult.maxDrawdown
    : 0;

  const kellyPercentage =
    avgWinLossRatio > 0
      ? (winRate - (1 - winRate) / avgWinLossRatio) * 100
      : 0;

  // Per-asset breakdown
  const assetMap = new Map<string, TradeSession[]>();
  for (const s of closed) {
    const existing = assetMap.get(s.asset);
    if (existing) {
      existing.push(s);
    } else {
      assetMap.set(s.asset, [s]);
    }
  }

  const assetBreakdown: Record<string, AssetStats> = {};
  for (const [asset, assetSessions] of assetMap) {
    assetBreakdown[asset] = computeAssetStats(assetSessions, asset);
  }

  return {
    totalNetPnl,
    totalGrossPnl,
    totalFees,
    totalSessions,
    winningSessions,
    losingSessions,
    winRate,
    profitFactor,
    avgWin,
    avgLoss,
    avgWinLossRatio,
    expectancy,
    maxDrawdown: ddResult.maxDrawdown,
    maxDrawdownPct: ddResult.maxDrawdownPct,
    sharpeRatio,
    sortinoRatio,
    calmarRatio,
    kellyPercentage,
    longestWinStreak,
    longestLossStreak,
    currentStreak,
    currentStreakType,
    equityCurve,
    runningDrawdown,
    dailyPnL,
    assetBreakdown,
  };
}

export function computeAssetStats(
  sessions: TradeSession[],
  asset: string,
): AssetStats {
  const closed = sessions.filter((s) => s.closeTime !== null);
  const wins = closed.filter((s) => s.netPnl > 0);
  const winRate = closed.length > 0 ? wins.length / closed.length : 0;

  const totalNetPnl = sessions.reduce((sum, s) => sum + s.netPnl, 0);
  const avgNetPnl = closed.length > 0 ? totalNetPnl / closed.length : 0;

  const grossProfit = wins.reduce((sum, s) => sum + s.netPnl, 0);
  const grossLoss = Math.abs(
    closed.filter((s) => s.netPnl < 0).reduce((sum, s) => sum + s.netPnl, 0),
  );
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : 0;

  const longs = closed.filter((s) => s.side === 'long');
  const shorts = closed.filter((s) => s.side === 'short');
  const longWR = longs.length > 0
    ? longs.filter((s) => s.netPnl > 0).length / longs.length
    : 0;
  const shortWR = shorts.length > 0
    ? shorts.filter((s) => s.netPnl > 0).length / shorts.length
    : 0;

  const totalFees = sessions.reduce((sum, s) => sum + s.totalFees, 0);

  return {
    asset,
    totalSessions: closed.length,
    winRate,
    totalNetPnl,
    avgNetPnl,
    profitFactor,
    longSessions: longs.length,
    shortSessions: shorts.length,
    longWR,
    shortWR,
    totalFees,
  };
}

export function computeDailyStats(sessions: TradeSession[]): DailyStats[] {
  const byDay = new Map<string, TradeSession[]>();

  for (const s of sessions) {
    const date = s.openTime.toISOString().slice(0, 10);
    const existing = byDay.get(date);
    if (existing) {
      existing.push(s);
    } else {
      byDay.set(date, [s]);
    }
  }

  const stats: DailyStats[] = [];

  for (const [date, daySessions] of byDay) {
    const netPnl = daySessions.reduce((sum, s) => sum + s.netPnl, 0);
    const grossPnl = daySessions.reduce((sum, s) => sum + s.grossPnl, 0);
    const fees = daySessions.reduce((sum, s) => sum + s.totalFees, 0);
    const wins = daySessions.filter((s) => s.netPnl > 0);
    const losses = daySessions.filter((s) => s.netPnl < 0);

    // Top/worst asset by PnL
    const assetPnL = new Map<string, number>();
    for (const s of daySessions) {
      assetPnL.set(s.asset, (assetPnL.get(s.asset) ?? 0) + s.netPnl);
    }
    let topAsset = '';
    let worstAsset = '';
    let bestPnl = -Infinity;
    let worstPnl = Infinity;
    for (const [a, pnl] of assetPnL) {
      if (pnl > bestPnl) { bestPnl = pnl; topAsset = a; }
      if (pnl < worstPnl) { worstPnl = pnl; worstAsset = a; }
    }

    const sortedByPnl = [...daySessions].sort((a, b) => b.netPnl - a.netPnl);

    stats.push({
      date,
      netPnl,
      grossPnl,
      fees,
      sessionCount: daySessions.length,
      winCount: wins.length,
      lossCount: losses.length,
      winRate: daySessions.length > 0 ? wins.length / daySessions.length : 0,
      topAsset,
      worstAsset,
      bestSession: sortedByPnl[0]?.netPnl ?? 0,
      worstSession: sortedByPnl[sortedByPnl.length - 1]?.netPnl ?? 0,
    });
  }

  stats.sort((a, b) => a.date.localeCompare(b.date));
  return stats;
}
