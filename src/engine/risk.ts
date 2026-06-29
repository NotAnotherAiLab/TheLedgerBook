export interface DrawdownResult {
  maxDrawdown: number;
  maxDrawdownPct: number;
  maxDrawdownDuration: number;
  runningDrawdown: number[];
}

export function computeDrawdown(equityCurve: number[]): DrawdownResult {
  let peak = equityCurve[0] ?? 0;
  let maxDrawdown = 0;
  let maxDrawdownPct = 0;
  let currentDuration = 0;
  let maxDrawdownDuration = 0;
  const runningDrawdown: number[] = [];

  for (let i = 0; i < equityCurve.length; i++) {
    const value = equityCurve[i] ?? 0;

    if (value > peak) {
      peak = value;
      currentDuration = 0;
    }

    const dd = value - peak;
    const ddPct = peak > 0 ? Math.abs(dd) / peak : 0;

    runningDrawdown.push(dd);

    if (dd < 0) {
      currentDuration++;
      if (currentDuration > maxDrawdownDuration) {
        maxDrawdownDuration = currentDuration;
      }
    } else {
      currentDuration = 0;
    }

    if (Math.abs(dd) > Math.abs(maxDrawdown)) {
      maxDrawdown = dd;
    }
    if (ddPct > maxDrawdownPct) {
      maxDrawdownPct = ddPct;
    }
  }

  return {
    maxDrawdown,
    maxDrawdownPct,
    maxDrawdownDuration,
    runningDrawdown,
  };
}

export function computeSharpe(dailyReturns: number[]): number {
  if (dailyReturns.length < 2) return 0;

  const mean = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
  const variance =
    dailyReturns.reduce((sum, r) => sum + (r - mean) ** 2, 0) /
    (dailyReturns.length - 1);
  const stddev = Math.sqrt(variance);

  if (stddev === 0) return 0;
  return (mean / stddev) * Math.sqrt(252);
}

export function computeSortino(dailyReturns: number[]): number {
  if (dailyReturns.length < 2) return 0;

  const mean = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
  const downside = dailyReturns.filter((r) => r < 0);
  if (downside.length < 2) return 0;

  const downVariance =
    downside.reduce((sum, r) => sum + (r - 0) ** 2, 0) / (downside.length - 1);
  const downStddev = Math.sqrt(downVariance);

  if (downStddev === 0) return 0;
  return (mean / downStddev) * Math.sqrt(252);
}

export function computeKelly(
  winRate: number,
  avgWin: number,
  avgLoss: number,
): number {
  if (avgLoss === 0) return 0;
  return (winRate - (1 - winRate) / (avgWin / avgLoss)) * 100;
}
