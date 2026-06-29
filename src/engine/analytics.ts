import type { TradeSession, DailyStats } from '@/types';

// ─── Time-of-Day Matrix ───

export interface TimeOfDayCell {
  dayOfWeek: number;
  hour: number;
  sessionCount: number;
  winRate: number;
  netPnl: number;
  avgNetPnl: number;
}

export function computeTimeOfDayMatrix(
  sessions: TradeSession[],
): TimeOfDayCell[] {
  const closed = sessions.filter((s) => s.closeTime !== null);
  const buckets: Map<string, TradeSession[]> = new Map();

  for (const s of closed) {
    const dow = s.openTime.getUTCDay();
    const hour = s.openTime.getUTCHours();
    const key = `${dow}:${hour}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.push(s);
    } else {
      buckets.set(key, [s]);
    }
  }

  const cells: TimeOfDayCell[] = [];
  for (const [key, group] of buckets) {
    const [dow, hour] = key.split(':').map(Number);
    const wins = group.filter((s) => s.netPnl > 0);
    const netPnl = group.reduce((sum, s) => sum + s.netPnl, 0);

    cells.push({
      dayOfWeek: dow ?? 0,
      hour: hour ?? 0,
      sessionCount: group.length,
      winRate: group.length > 0 ? wins.length / group.length : 0,
      netPnl,
      avgNetPnl: group.length > 0 ? netPnl / group.length : 0,
    });
  }

  return cells;
}

// ─── Hold Time Scatter ───

export interface HoldTimePoint {
  sessionId: string;
  asset: string;
  side: 'long' | 'short';
  durationMs: number;
  netPnl: number;
  size: number;
}

export function computeHoldTimeScatter(
  sessions: TradeSession[],
): HoldTimePoint[] {
  return sessions
    .filter((s) => s.closeTime !== null)
    .map((s) => ({
      sessionId: s.sessionId,
      asset: s.asset,
      side: s.side,
      durationMs: s.duration,
      netPnl: s.netPnl,
      size: s.size,
    }));
}

// ─── Streak Series ───

export interface StreakSegment {
  index: number;
  result: 'win' | 'loss';
  netPnl: number;
  streakLength: number;
  runningEquity: number;
  timestamp: string;
}

export function computeStreakSeries(
  sessions: TradeSession[],
): StreakSegment[] {
  const closed = sessions
    .filter((s) => s.closeTime !== null)
    .sort((a, b) => a.openTime.getTime() - b.openTime.getTime());

  const segments: StreakSegment[] = [];
  let equity = 0;
  let currentStreak = 0;
  let currentResult: 'win' | 'loss' | null = null;

  for (let i = 0; i < closed.length; i++) {
    const s = closed[i]!;
    equity += s.netPnl;
    const result: 'win' | 'loss' = s.netPnl > 0 ? 'win' : 'loss';

    if (result === currentResult) {
      currentStreak++;
    } else {
      currentStreak = 1;
      currentResult = result;
    }

    segments.push({
      index: i,
      result,
      netPnl: s.netPnl,
      streakLength: currentStreak,
      runningEquity: equity,
      timestamp: s.openTime.toISOString().slice(0, 10),
    });
  }

  return segments;
}

// ─── Fee Series ───

export interface FeeSeriesPoint {
  date: string;
  fees: number;
  grossPnl: number;
  netPnl: number;
  feeDragRatio: number;
}

export function computeFeeSeries(
  dailyStats: DailyStats[],
): FeeSeriesPoint[] {
  return dailyStats
    .map((d) => ({
      date: d.date,
      fees: d.fees,
      grossPnl: d.grossPnl,
      netPnl: d.netPnl,
      feeDragRatio: d.grossPnl !== 0 ? Math.abs(d.fees / d.grossPnl) : 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// ─── Long/Short Comparison ───

export interface LongShortComparisonRow {
  asset: string;
  longSessions: number;
  shortSessions: number;
  longWinRate: number;
  shortWinRate: number;
  longNetPnl: number;
  shortNetPnl: number;
}

export function computeLongShortComparison(
  sessions: TradeSession[],
): LongShortComparisonRow[] {
  const closed = sessions.filter((s) => s.closeTime !== null);
  const byAsset = new Map<string, TradeSession[]>();

  for (const s of closed) {
    const existing = byAsset.get(s.asset);
    if (existing) {
      existing.push(s);
    } else {
      byAsset.set(s.asset, [s]);
    }
  }

  const rows: LongShortComparisonRow[] = [];

  for (const [asset, assetSessions] of byAsset) {
    const longs = assetSessions.filter((s) => s.side === 'long');
    const shorts = assetSessions.filter((s) => s.side === 'short');

    rows.push({
      asset,
      longSessions: longs.length,
      shortSessions: shorts.length,
      longWinRate:
        longs.length > 0
          ? longs.filter((s) => s.netPnl > 0).length / longs.length
          : 0,
      shortWinRate:
        shorts.length > 0
          ? shorts.filter((s) => s.netPnl > 0).length / shorts.length
          : 0,
      longNetPnl: longs.reduce((sum, s) => sum + s.netPnl, 0),
      shortNetPnl: shorts.reduce((sum, s) => sum + s.netPnl, 0),
    });
  }

  return rows.sort(
    (a, b) =>
      Math.abs(b.longNetPnl) +
      Math.abs(b.shortNetPnl) -
      (Math.abs(a.longNetPnl) + Math.abs(a.shortNetPnl)),
  );
}

// ─── Size vs PnL Scatter ───

export interface SizePnlPoint {
  sessionId: string;
  asset: string;
  size: number;
  netPnl: number;
  durationMs: number;
  side: 'long' | 'short';
}

export function computeSizePnlScatter(
  sessions: TradeSession[],
): SizePnlPoint[] {
  return sessions
    .filter((s) => s.closeTime !== null)
    .map((s) => ({
      sessionId: s.sessionId,
      asset: s.asset,
      size: s.size,
      netPnl: s.netPnl,
      durationMs: s.duration,
      side: s.side,
    }));
}

// ─── Supporting detail helpers ───

export function computeBestWorstHour(
  cells: TimeOfDayCell[],
): { best: TimeOfDayCell | null; worst: TimeOfDayCell | null } {
  if (cells.length === 0) return { best: null, worst: null };
  let best = cells[0]!;
  let worst = cells[0]!;
  for (const c of cells) {
    if (c.avgNetPnl > best.avgNetPnl) best = c;
    if (c.avgNetPnl < worst.avgNetPnl) worst = c;
  }
  return { best, worst };
}

export function computeBestWorstWeekday(
  cells: TimeOfDayCell[],
): { best: TimeOfDayCell | null; worst: TimeOfDayCell | null } {
  // Aggregate by dayOfWeek
  const byDay = new Map<number, { netPnl: number; count: number }>();
  for (const c of cells) {
    const existing = byDay.get(c.dayOfWeek);
    if (existing) {
      existing.netPnl += c.netPnl;
      existing.count += c.sessionCount;
    } else {
      byDay.set(c.dayOfWeek, { netPnl: c.netPnl, count: c.sessionCount });
    }
  }

  let bestKey = -1;
  let worstKey = -1;
  let bestAvg = -Infinity;
  let worstAvg = Infinity;

  for (const [dow, data] of byDay) {
    const avg = data.count > 0 ? data.netPnl / data.count : 0;
    if (avg > bestAvg) {
      bestAvg = avg;
      bestKey = dow;
    }
    if (avg < worstAvg) {
      worstAvg = avg;
      worstKey = dow;
    }
  }

  return {
    best: bestKey >= 0
      ? { dayOfWeek: bestKey, hour: 0, sessionCount: 0, winRate: 0, netPnl: 0, avgNetPnl: bestAvg }
      : null,
    worst: worstKey >= 0
      ? { dayOfWeek: worstKey, hour: 0, sessionCount: 0, winRate: 0, netPnl: 0, avgNetPnl: worstAvg }
      : null,
  };
}

export function computeAvgHoldTime(
  sessions: TradeSession[],
  result: 'win' | 'loss' | 'all',
): number {
  const filtered = sessions.filter((s) => s.closeTime !== null);
  const subset =
    result === 'all'
      ? filtered
      : result === 'win'
        ? filtered.filter((s) => s.netPnl > 0)
        : filtered.filter((s) => s.netPnl < 0);
  if (subset.length === 0) return 0;
  return subset.reduce((sum, s) => sum + s.duration, 0) / subset.length;
}

export function computeAvgSize(
  sessions: TradeSession[],
  result: 'win' | 'loss' | 'all',
): number {
  const filtered = sessions.filter((s) => s.closeTime !== null);
  const subset =
    result === 'all'
      ? filtered
      : result === 'win'
        ? filtered.filter((s) => s.netPnl > 0)
        : filtered.filter((s) => s.netPnl < 0);
  if (subset.length === 0) return 0;
  return subset.reduce((sum, s) => sum + s.size, 0) / subset.length;
}
