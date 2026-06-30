import type { TradeRecord, TradeSession } from '@/types';

/**
 * Group raw trades into reconstructed sessions.
 * Tracks running position per asset: when position crosses
 * from 0 to non-zero → new session opens. When position
 * returns to 0 or flips → session closes.
 */
export function buildSessions(trades: TradeRecord[]): TradeSession[] {
  const sessions: TradeSession[] = [];

  // Group trades by asset
  const byAsset = new Map<string, TradeRecord[]>();
  for (const t of trades) {
    const existing = byAsset.get(t.asset);
    if (existing) {
      existing.push(t);
    } else {
      byAsset.set(t.asset, [t]);
    }
  }

  for (const [asset, assetTrades] of byAsset) {
    // Sort by timestamp
    assetTrades.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    let runningPosition = 0;
    let sessionTrades: TradeRecord[] = [];
    let sessionOpenTime: Date | null = null;

    const finalizeSession = (closeTime: Date | null) => {
      if (sessionTrades.length === 0) return;

      const lastTrade = sessionTrades[sessionTrades.length - 1];
      const firstTrade = sessionTrades[0];

      // Determine side
      const firstDir = firstTrade.direction;
      const side: 'long' | 'short' = firstDir.includes('Long') ? 'long' : 'short';

      // Opening trades and closing trades
      const openingTrades = sessionTrades.filter((t) => t.isOpening);
      const closingTrades = sessionTrades.filter((t) => t.isClosing);

      // VWAP entry
      let entryNotional = 0;
      let entrySize = 0;
      for (const t of openingTrades) {
        entryNotional += t.notional;
        entrySize += t.size;
      }
      const openPrice = entrySize > 0 ? entryNotional / entrySize : firstTrade.price;

      // VWAP exit
      let exitNotional = 0;
      let exitSize = 0;
      for (const t of closingTrades) {
        exitNotional += t.notional;
        exitSize += t.size;
      }
      const closePrice = exitSize > 0 ? exitNotional / exitSize : lastTrade.price;

      // Sum closedPnl across all session trades (Hyperliquid closedPnl is net of fees)
      const netPnl = sessionTrades.reduce((sum, t) => sum + t.closedPnl, 0);
      const totalFees = sessionTrades.reduce((sum, t) => sum + Math.abs(t.fee), 0);
      const grossPnl = netPnl + totalFees; // reconstruct gross by adding fees back

      const openTime = sessionOpenTime ?? firstTrade.timestamp;
      const duration = closeTime
        ? closeTime.getTime() - openTime.getTime()
        : 0;

      const maxSize = Math.max(...sessionTrades.map((t) => Math.abs(t.startPosition + t.size)));

      // Approximate MFE/MAE from fill data
      let runningUnrealized = 0;
      let bestUnrealized = 0;
      let worstUnrealized = 0;
      for (const t of sessionTrades) {
        runningUnrealized += t.closedPnl;
        if (runningUnrealized > bestUnrealized) bestUnrealized = runningUnrealized;
        if (runningUnrealized < worstUnrealized) worstUnrealized = runningUnrealized;
      }

      const sessionId = crypto.randomUUID();

      sessions.push({
        sessionId,
        asset,
        side,
        openTime,
        closeTime,
        openPrice,
        closePrice,
        size: maxSize,
        totalNotional: sessionTrades.reduce((sum, t) => sum + t.notional, 0),
        grossPnl,
        totalFees,
        netPnl,
        duration,
        rMultiple: 0, // Computed later with R-value from settings
        maxFavorableExcursion: bestUnrealized,
        maxAdverseExcursion: worstUnrealized,
        trades: [...sessionTrades],
      });
    };

    for (const trade of assetTrades) {
      const prevPosition = runningPosition;
      // Long: Open adds, Close subtracts.  Short: Open subtracts, Close adds.
      const delta = trade.isLong ? trade.size : -trade.size;
      runningPosition += trade.isOpening ? delta : -delta;

      if (sessionTrades.length === 0) {
        // Start new session
        sessionOpenTime = trade.timestamp;
      }

      sessionTrades.push(trade);

      // Check if position closed (back to 0 or flipped)
      const wasNonZero = prevPosition !== 0;
      const isNowZero = Math.abs(runningPosition) < 1e-8;
      const flipped = prevPosition > 0 && runningPosition < 0 || prevPosition < 0 && runningPosition > 0;

      if (wasNonZero && (isNowZero || flipped)) {
        // Session closed — either position hit zero or flipped direction.
        // closeTime = last trade timestamp (session DID close, not left open)
        finalizeSession(trade.timestamp);
        sessionTrades = [];
        sessionOpenTime = null;

        // If position flipped, carry the remainder into new session.
        // The trade that caused the flip is already in the old session
        // (its closedPnl belongs there). The new session starts fresh —
        // runningPosition already reflects the residual position.
        if (flipped && Math.abs(runningPosition) > 1e-8) {
          sessionOpenTime = trade.timestamp;
          // Do NOT push the flip trade into the new session — it's already
          // in the old session. The new session starts with the residual
          // position and the next trade in the CSV.
        }
      }
    }

    // Finalize any remaining (truly open) session
    if (sessionTrades.length > 0) {
      finalizeSession(null);
    }
  }

  return sessions;
}

export function groupByDay(
  sessions: TradeSession[],
): Map<string, TradeSession[]> {
  const map = new Map<string, TradeSession[]>();
  for (const s of sessions) {
    const key = s.openTime.toISOString().slice(0, 10);
    const existing = map.get(key);
    if (existing) {
      existing.push(s);
    } else {
      map.set(key, [s]);
    }
  }
  return map;
}

export function groupByAsset(
  sessions: TradeSession[],
): Map<string, TradeSession[]> {
  const map = new Map<string, TradeSession[]>();
  for (const s of sessions) {
    const existing = map.get(s.asset);
    if (existing) {
      existing.push(s);
    } else {
      map.set(s.asset, [s]);
    }
  }
  return map;
}

export function groupByMonth(
  sessions: TradeSession[],
): Map<string, TradeSession[]> {
  const map = new Map<string, TradeSession[]>();
  for (const s of sessions) {
    const key = s.openTime.toISOString().slice(0, 7);
    const existing = map.get(key);
    if (existing) {
      existing.push(s);
    } else {
      map.set(key, [s]);
    }
  }
  return map;
}
