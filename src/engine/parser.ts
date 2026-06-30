import Papa from 'papaparse';
import type { TradeRecord, TradeDirection } from '@/types';

// Raw row supports both schema variants:
// Full schema: time,coin,side,px,sz,notional,fee,closedPnl,dir,hash,crossed,startPosition
// Compact schema: time,coin,dir,px,sz,ntl,fee,closedPnl
type RawRow = Record<string, string>;

function getField(row: RawRow, ...names: string[]): string {
  for (const name of names) {
    const val = row[name];
    if (val !== undefined) return val;
  }
  return '';
}

function generateId(row: RawRow, index: number, asset: string, timestamp: Date): string {
  const hash = getField(row, 'hash');
  if (hash) return hash;
  const ts = timestamp.getTime();
  if (!isNaN(ts)) return `${asset}-${ts}-${index}`;
  return `${asset}-${index}-${crypto.randomUUID().slice(0, 8)}`;
}

function parseDate(raw: string): Date | null {
  if (!raw || !raw.trim()) return null;

  // Format: "M/D/YYYY - HH:MM:SS" (Hyperliquid export)
  const hlMatch = raw.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s*-\s*(\d{1,2}):(\d{2}):(\d{2})$/,
  );
  if (hlMatch) {
    const [, month, day, year, hour, min, sec] = hlMatch;
    const d = new Date(
      parseInt(year!),
      parseInt(month!) - 1,
      parseInt(day!),
      parseInt(hour!),
      parseInt(min!),
      parseInt(sec!),
    );
    if (!isNaN(d.getTime())) return d;
  }

  // Unix timestamp (milliseconds)
  const num = Number(raw);
  if (!isNaN(num) && num > 1_000_000_000) {
    return new Date(num);
  }

  // ISO string
  const d = new Date(raw);
  if (!isNaN(d.getTime())) return d;

  return null;
}

function parseFloatSafe(raw: string): number {
  const n = parseFloat(raw);
  return isNaN(n) ? 0 : n;
}

function normalizeSide(dir: string, rawSide: string): 'buy' | 'sell' {
  // Use explicit side column first
  if (rawSide) {
    const s = rawSide.trim().toUpperCase();
    if (s === 'B' || s === 'BUY') return 'buy';
    if (s === 'S' || s === 'SELL') return 'sell';
  }
  // Derive from direction
  const lower = dir.toLowerCase();
  if (
    lower === 'buy' ||
    lower.includes('long') ||
    lower === 'short > long'
  ) {
    return 'buy';
  }
  return 'sell';
}

function normalizeDirection(raw: string): TradeDirection {
  const lower = raw.trim().toLowerCase();

  // Explicit directional
  if (lower === 'open long' || lower === 'ol' || lower === 'open_long')
    return 'Open Long';
  if (lower === 'close long' || lower === 'cl' || lower === 'close_long')
    return 'Close Long';
  if (lower === 'open short' || lower === 'os' || lower === 'open_short')
    return 'Open Short';
  if (lower === 'close short' || lower === 'cs' || lower === 'close_short')
    return 'Close Short';

  // Simple Buy/Sell from Hyperliquid export
  // Buy = opening long, Sell = closing long (default interpretation)
  if (lower === 'buy') return 'Open Long';
  if (lower === 'sell') return 'Close Long';

  // Position flip marker
  if (lower === 'short > long') return 'Close Short';

  // Fallback
  return raw.trim() as TradeDirection;
}

function normalizeAsset(raw: string): string {
  let asset = raw.trim();
  if (!asset) return '';

  // Strip /USDC suffix
  asset = asset.replace(/\/USDC$/i, '');

  // Strip (xyz) and similar suffixes
  asset = asset.replace(/\s*\([^)]*\)\s*/g, '').trim();

  // Normalize common names
  asset = asset.replace(/^S&P500$/i, 'SPX');

  return asset || raw.trim();
}

export function parseHyperliquidCSV(file: File): Promise<TradeRecord[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<RawRow>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete(results) {
        try {
          const fieldNames = results.meta.fields ?? [];
          const hasNotionalCol = fieldNames.some(
            (f) => f.toLowerCase() === 'notional',
          );

          const trades: TradeRecord[] = [];

          for (let i = 0; i < results.data.length; i++) {
            const row = results.data[i]!;

            const timestamp = parseDate(getField(row, 'time'));
            if (!timestamp) continue;

            const rawAsset = getField(row, 'coin');
            const asset = normalizeAsset(rawAsset);
            if (!asset) continue;

            const rawDir = getField(row, 'dir');
            const direction = normalizeDirection(rawDir);
            // Hyperliquid uses Buy/Sell format for long positions (not raw fills — these ARE the trade records).
            // Do NOT flag them as skippable raw fills; they carry the canonical PnL data.
            const isRawFill = false;

            const rawSide = getField(row, 'side');
            const side = normalizeSide(rawDir, rawSide);

            const price = parseFloatSafe(getField(row, 'px'));
            const size = parseFloatSafe(getField(row, 'sz'));

            // notional: try 'notional' then 'ntl'
            const notionalRaw = hasNotionalCol
              ? getField(row, 'notional')
              : getField(row, 'ntl', 'notional');
            const notional =
              parseFloatSafe(notionalRaw) || price * size;

            const fee = parseFloatSafe(getField(row, 'fee'));
            const closedPnl = parseFloatSafe(
              getField(row, 'closedPnl', 'closedpnl'),
            );

            const txHash = getField(row, 'hash');
            const crossedRaw = getField(row, 'crossed');
            const crossed =
              crossedRaw?.toLowerCase() === 'true';
            const startPosition = parseFloatSafe(
              getField(row, 'startPosition', 'startposition'),
            );

            const isOpening = direction.includes('Open');
            const isClosing = direction.includes('Close');
            const isLong = direction.includes('Long');
            const isShort = direction.includes('Short');
            // Hyperliquid's closedPnl already includes fees — no additional fee adjustment needed
            // NOTE: closedPnl is net-of-fees from Hyperliquid. Do NOT subtract fee again.
            const netPnl = closedPnl;

            trades.push({
              id: generateId(row, i, asset, timestamp),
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
              isRawFill,
            });
          }

          trades.sort(
            (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
          );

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
