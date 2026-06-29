import Papa from 'papaparse';
import type { TradeRecord, TradeDirection } from '@/types';

interface RawHLRow {
  time: string;
  coin: string;
  side: string;
  px: string;
  sz: string;
  notional: string;
  fee: string;
  closedPnl: string;
  dir: string;
  hash: string;
  crossed: string;
  startPosition: string;
}

function generateId(row: RawHLRow, index: number): string {
  if (row.hash && row.hash.length > 0) {
    return row.hash;
  }
  const ts = new Date(row.time).getTime();
  if (!isNaN(ts)) {
    return `${row.coin}-${ts}-${index}`;
  }
  return `${row.coin}-${index}-${crypto.randomUUID().slice(0, 8)}`;
}

function parseDate(raw: string): Date | null {
  // Try Unix timestamp (milliseconds)
  const num = Number(raw);
  if (!isNaN(num) && num > 0) {
    return new Date(num);
  }
  // Try ISO string
  const d = new Date(raw);
  if (!isNaN(d.getTime())) {
    return d;
  }
  return null;
}

function parseFloatSafe(raw: string): number {
  const n = parseFloat(raw);
  return isNaN(n) ? 0 : n;
}

function normalizeSide(raw: string): 'buy' | 'sell' {
  const s = raw.trim().toUpperCase();
  if (s === 'B' || s === 'BUY') return 'buy';
  return 'sell';
}

function normalizeDirection(raw: string): TradeDirection {
  const d = raw.trim();
  // Map common abbreviations
  const lower = d.toLowerCase();
  if (lower === 'open long' || lower === 'ol' || lower === 'open_long') return 'Open Long';
  if (lower === 'close long' || lower === 'cl' || lower === 'close_long') return 'Close Long';
  if (lower === 'open short' || lower === 'os' || lower === 'open_short') return 'Open Short';
  if (lower === 'close short' || lower === 'cs' || lower === 'close_short') return 'Close Short';
  // Fallback to original
  return d as TradeDirection;
}

export function parseHyperliquidCSV(file: File): Promise<TradeRecord[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<RawHLRow>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete(results) {
        try {
          const trades: TradeRecord[] = [];

          for (let i = 0; i < results.data.length; i++) {
            const row = results.data[i] as RawHLRow;

            const timestamp = parseDate(row.time);
            if (!timestamp) continue; // Skip invalid rows

            const asset = (row.coin || '').trim();
            if (!asset) continue;

            const side = normalizeSide(row.side);
            const price = parseFloatSafe(row.px);
            const size = parseFloatSafe(row.sz);
            const notional = parseFloatSafe(row.notional) || price * size;
            const fee = parseFloatSafe(row.fee);
            const closedPnl = parseFloatSafe(row.closedPnl);
            const direction = normalizeDirection(row.dir);
            const txHash = (row.hash || '').trim();
            const crossed = row.crossed?.toLowerCase() === 'true';
            const startPosition = parseFloatSafe(row.startPosition);

            const isOpening = direction.includes('Open');
            const isClosing = direction.includes('Close');
            const isLong = direction.includes('Long');
            const isShort = direction.includes('Short');
            const netPnl = closedPnl - Math.abs(fee);

            trades.push({
              id: generateId(row, i),
              timestamp,
              asset,
              side,
              price,
              size,
              notional,
              fee,
              closedPnl,
              direction,
              txHash,
              crossed,
              startPosition,
              isOpening,
              isClosing,
              isLong,
              isShort,
              netPnl,
            });
          }

          // Sort by timestamp ascending
          trades.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

          resolve(trades);
        } catch (err) {
          reject(err);
        }
      },
      error(err: Error) {
        reject(new Error(`CSV parse error: ${err.message}`));
      },
    });
  });
}

export function getUniqueAssets(trades: TradeRecord[]): string[] {
  return [...new Set(trades.map((t) => t.asset))].sort();
}
