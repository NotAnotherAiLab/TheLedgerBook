import type { TradeSession, PatternAlert } from '@/types';

// ─── 1. Revenge Trade Detector ───

function detectRevengeTrading(sessions: TradeSession[]): PatternAlert | null {
  const closed = sessions
    .filter((s) => s.closeTime !== null)
    .sort((a, b) => a.openTime.getTime() - b.openTime.getTime());

  const losers = closed.filter((s) => s.netPnl < 0);
  const avgLoss =
    losers.length > 0
      ? losers.reduce((sum, s) => sum + Math.abs(s.netPnl), 0) / losers.length
      : 0;
  const threshold = avgLoss * 1.5;

  const revengeIds: string[] = [];
  for (let i = 1; i < closed.length; i++) {
    const prev = closed[i - 1]!;
    const curr = closed[i]!;
    if (prev.netPnl >= 0) continue;
    if (Math.abs(prev.netPnl) < threshold) continue;

    const timeSince = curr.openTime.getTime() - (prev.closeTime?.getTime() ?? prev.openTime.getTime());
    if (timeSince < 5 * 60 * 1000) {
      revengeIds.push(curr.sessionId);
    }
  }

  if (revengeIds.length === 0) return null;

  const revengeLosses = closed
    .filter((s) => revengeIds.includes(s.sessionId) && s.netPnl < 0)
    .reduce((sum, s) => sum + Math.abs(s.netPnl), 0);

  return {
    id: 'revenge',
    name: 'Revenge Trading',
    severity: revengeIds.length > 5 ? 'critical' : 'warning',
    description: `${revengeIds.length} sessions opened within 5min of a significant loss (threshold: $${avgLoss.toFixed(0)}). These cost $${revengeLosses.toFixed(0)}.`,
    affectedSessionIds: revengeIds,
    estimatedMonthlyCost: revengeLosses * 1.5,
  };
}

// ─── 2. Overtrading Detector ───

function detectOvertrading(sessions: TradeSession[]): PatternAlert | null {
  const closed = sessions.filter((s) => s.closeTime !== null);
  const byDate = new Map<string, TradeSession[]>();

  for (const s of closed) {
    const d = s.openTime.toISOString().slice(0, 10);
    const existing = byDate.get(d);
    if (existing) {
      existing.push(s);
    } else {
      byDate.set(d, [s]);
    }
  }

  const dailyCounts = [...byDate.values()].map((g) => g.length);
  if (dailyCounts.length === 0) return null;
  const avg = dailyCounts.reduce((a, b) => a + b, 0) / dailyCounts.length;
  const threshold = avg * 1.5;

  const heavyDays = [...byDate.entries()].filter(
    ([, group]) => group.length > threshold,
  );

  if (heavyDays.length < 3) return null;

  const affectedIds = heavyDays.flatMap(([, g]) => g.map((s) => s.sessionId));
  const heavyDayLosses = affectedIds
    .map((id) => closed.find((s) => s.sessionId === id))
    .filter((s): s is TradeSession => s !== undefined && s.netPnl < 0)
    .reduce((sum, s) => sum + Math.abs(s.netPnl), 0);

  return {
    id: 'overtrading',
    name: 'Overtrading',
    severity: heavyDays.length > 10 ? 'critical' : 'warning',
    description: `${heavyDays.length} days exceeded 150% of avg session count (${avg.toFixed(0)} → ${threshold.toFixed(0)}). Losses on these days: $${heavyDayLosses.toFixed(0)}.`,
    affectedSessionIds: affectedIds,
    estimatedMonthlyCost: heavyDayLosses,
  };
}

// ─── 3. Late-Day Fade Detector ───

function detectLateDayFade(sessions: TradeSession[]): PatternAlert | null {
  const closed = sessions.filter((s) => s.closeTime !== null);
  const morning = closed.filter((s) => s.openTime.getUTCHours() < 15);
  const afternoon = closed.filter((s) => s.openTime.getUTCHours() >= 15);

  if (morning.length < 5 || afternoon.length < 5) return null;

  const morningWR =
    morning.filter((s) => s.netPnl > 0).length / morning.length;
  const afternoonWR =
    afternoon.filter((s) => s.netPnl > 0).length / afternoon.length;
  const drop = morningWR - afternoonWR;

  if (drop < 0.20) return null;

  const afternoonLosses = afternoon
    .filter((s) => s.netPnl < 0)
    .reduce((sum, s) => sum + Math.abs(s.netPnl), 0);

  return {
    id: 'late-day-fade',
    name: 'Late-Day Fade',
    severity: drop > 0.30 ? 'critical' : 'warning',
    description: `Win rate drops ${(drop * 100).toFixed(0)}% after 15:00 (${(morningWR * 100).toFixed(0)}% → ${(afternoonWR * 100).toFixed(0)}%). Afternoon losses: $${afternoonLosses.toFixed(0)}.`,
    affectedSessionIds: afternoon.map((s) => s.sessionId),
    estimatedMonthlyCost: afternoonLosses,
  };
}

// ─── 4. Size Creep Detector ───

function detectSizeCreep(sessions: TradeSession[]): PatternAlert | null {
  const closed = sessions
    .filter((s) => s.closeTime !== null)
    .sort((a, b) => a.openTime.getTime() - b.openTime.getTime());

  const creepChains: TradeSession[][] = [];
  let chain: TradeSession[] = [];

  for (const s of closed) {
    if (s.netPnl < 0) {
      if (
        chain.length === 0 ||
        s.size > (chain[chain.length - 1]?.size ?? 0)
      ) {
        chain.push(s);
      } else {
        if (chain.length >= 3) creepChains.push([...chain]);
        chain = [s];
      }
    } else {
      if (chain.length >= 3) creepChains.push([...chain]);
      chain = [];
    }
  }
  if (chain.length >= 3) creepChains.push(chain);

  if (creepChains.length === 0) return null;

  const allSessions = creepChains.flat();
  const totalLoss = allSessions
    .filter((s) => s.netPnl < 0)
    .reduce((sum, s) => sum + Math.abs(s.netPnl), 0);

  const chainLengths = creepChains.map((c) => c.length).join('/');

  return {
    id: 'size-creep',
    name: 'Size Creep',
    severity: creepChains.length > 3 ? 'critical' : 'warning',
    description: `${creepChains.length} chains of ${chainLengths} consecutive losses with increasing size. Total: $${totalLoss.toFixed(0)}.`,
    affectedSessionIds: allSessions.map((s) => s.sessionId),
    estimatedMonthlyCost: totalLoss,
  };
}

// ─── 5. Early Exit Detector ───

function detectEarlyExit(sessions: TradeSession[]): PatternAlert | null {
  const closed = sessions.filter((s) => s.closeTime !== null);
  const earlyExits = closed.filter(
    (s) =>
      s.netPnl > 0 &&
      s.maxFavorableExcursion > 0 &&
      s.maxFavorableExcursion / s.netPnl > 2.0,
  );

  if (earlyExits.length < 3) return null;

  const missedProfit = earlyExits.reduce(
    (sum, s) => sum + (s.maxFavorableExcursion - s.netPnl),
    0,
  );

  const avgRatio =
    earlyExits.reduce(
      (sum, s) => sum + s.maxFavorableExcursion / s.netPnl,
      0,
    ) / earlyExits.length;

  return {
    id: 'early-exit',
    name: 'Early Exit',
    severity: missedProfit > 500 ? 'critical' : 'warning',
    description: `${earlyExits.length} winning sessions where exit was at ${(avgRatio * 100).toFixed(0)}% less than available profit. Missed: $${missedProfit.toFixed(0)}.`,
    affectedSessionIds: earlyExits.map((s) => s.sessionId),
    estimatedMonthlyCost: missedProfit,
  };
}

// ─── 6. Fee Drag Detector ───

function detectFeeDrag(sessions: TradeSession[]): PatternAlert | null {
  const closed = sessions.filter((s) => s.closeTime !== null);
  if (closed.length < 10) return null;

  const totalGross = closed.reduce((sum, s) => sum + s.grossPnl, 0);
  const totalFees = closed.reduce((sum, s) => sum + s.totalFees, 0);

  if (totalGross <= 0) return null;
  const ratio = totalFees / totalGross;
  if (ratio < 0.15) return null;

  return {
    id: 'fee-drag',
    name: 'Fee Drag',
    severity: ratio > 0.25 ? 'critical' : 'warning',
    description: `Fees consume ${(ratio * 100).toFixed(1)}% of gross PnL ($${totalFees.toFixed(0)} in fees vs $${totalGross.toFixed(0)} gross).`,
    affectedSessionIds: closed.map((s) => s.sessionId),
    estimatedMonthlyCost: totalFees * 0.3,
  };
}

// ─── 7. Asset Bias Detector ───

function detectAssetBias(sessions: TradeSession[]): PatternAlert | null {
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

  const biases: {
    asset: string;
    longWR: number;
    shortWR: number;
    divergence: number;
    sessions: TradeSession[];
  }[] = [];

  for (const [asset, assetSessions] of byAsset) {
    const longs = assetSessions.filter((s) => s.side === 'long');
    const shorts = assetSessions.filter((s) => s.side === 'short');
    if (longs.length < 5 || shorts.length < 5) continue;

    const longWR = longs.filter((s) => s.netPnl > 0).length / longs.length;
    const shortWR =
      shorts.filter((s) => s.netPnl > 0).length / shorts.length;
    const divergence = Math.abs(longWR - shortWR);

    if (divergence > 0.20) {
      biases.push({ asset, longWR, shortWR, divergence, sessions: assetSessions });
    }
  }

  if (biases.length === 0) return null;

  biases.sort((a, b) => b.divergence - a.divergence);
  const top = biases[0]!;
  const direction = top.longWR > top.shortWR ? 'long' : 'short';
  const worseDir = direction === 'long' ? 'short' : 'long';
  const worseWR = direction === 'long' ? top.shortWR : top.longWR;

  const worseSessions = top.sessions
    .filter((s) => s.side === worseDir)
    .filter((s) => s.netPnl < 0);
  const cost = worseSessions.reduce((sum, s) => sum + Math.abs(s.netPnl), 0);

  return {
    id: 'asset-bias',
    name: `Asset Bias: ${top.asset.toUpperCase()}`,
    severity: top.divergence > 0.40 ? 'critical' : 'warning',
    description: `${top.asset.toUpperCase()}: ${direction}s win ${(Math.max(top.longWR, top.shortWR) * 100).toFixed(0)}% vs ${worseDir}s at ${(worseWR * 100).toFixed(0)}%. Stick to ${direction}s.`,
    affectedSessionIds: top.sessions.map((s) => s.sessionId),
    estimatedMonthlyCost: cost,
  };
}

// ─── Master Detector ───

export function detectPatterns(sessions: TradeSession[]): PatternAlert[] {
  const detectors = [
    detectRevengeTrading,
    detectOvertrading,
    detectLateDayFade,
    detectSizeCreep,
    detectEarlyExit,
    detectFeeDrag,
    detectAssetBias,
  ];

  const results = detectors
    .map((fn) => fn(sessions))
    .filter((r): r is PatternAlert => r !== null);

  const severityOrder = { critical: 0, warning: 1, info: 2 };
  results.sort((a, b) => {
    const sa = severityOrder[a.severity];
    const sb = severityOrder[b.severity];
    if (sa !== sb) return sa - sb;
    return b.estimatedMonthlyCost - a.estimatedMonthlyCost;
  });

  return results;
}
