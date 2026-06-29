import type { TradeSession, TradeRecord } from '@/types';

function downloadBlob(content: string, filename: string, mime = 'text/csv') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function csvEscape(value: unknown): string {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportSessionsToCsv(rows: TradeSession[]): void {
  const headers = [
    'Asset', 'Side', 'Open Time', 'Close Time', 'Duration (ms)',
    'Size', 'Entry Price', 'Exit Price', 'Gross PnL', 'Fees',
    'Net PnL', 'R-Multiple', 'MFE', 'MAE', 'Session ID',
  ];

  const lines = [headers.join(',')];

  for (const s of rows) {
    lines.push(
      [
        s.asset, s.side,
        s.openTime.toISOString(),
        s.closeTime?.toISOString() ?? '',
        s.duration, s.size,
        s.openPrice, s.closePrice,
        s.grossPnl, s.totalFees,
        s.netPnl, s.rMultiple,
        s.maxFavorableExcursion, s.maxAdverseExcursion,
        s.sessionId,
      ]
        .map(csvEscape)
        .join(','),
    );
  }

  downloadBlob(lines.join('\n'), `theledgerbook-sessions-${dateStamp()}.csv`);
}

export function exportTradesToCsv(rows: TradeRecord[]): void {
  const headers = [
    'Time', 'Asset', 'Side', 'Direction', 'Price', 'Size',
    'Notional', 'Fee', 'Closed PnL', 'Net PnL', 'Crossed', 'Tx Hash',
  ];

  const lines = [headers.join(',')];

  for (const t of rows) {
    lines.push(
      [
        t.timestamp.toISOString(),
        t.asset, t.side, t.direction,
        t.price, t.size, t.notional,
        t.fee, t.closedPnl, t.netPnl,
        t.crossed, t.txHash,
      ]
        .map(csvEscape)
        .join(','),
    );
  }

  downloadBlob(lines.join('\n'), `theledgerbook-trades-${dateStamp()}.csv`);
}
