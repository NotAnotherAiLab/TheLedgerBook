import type { TimeOfDayCell } from '@/engine/analytics';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface TimeOfDayHeatmapProps {
  cells: TimeOfDayCell[];
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function cellColor(avgNetPnl: number, maxAbs: number): string {
  if (maxAbs === 0) return 'var(--bg-surface)';
  const ratio = avgNetPnl / maxAbs; // -1 to 1
  if (ratio > 0) {
    const g = Math.floor(30 + 100 * ratio);
    return `rgb(0, ${g}, ${Math.floor(80 * ratio)})`;
  }
  const r = Math.floor(30 + 130 * Math.abs(ratio));
  return `rgb(${r}, ${Math.floor(30 - 20 * Math.abs(ratio))}, ${Math.floor(30 - 20 * Math.abs(ratio))})`;
}

export default function TimeOfDayHeatmap({ cells }: TimeOfDayHeatmapProps) {
  if (cells.length === 0) {
    return <EmptyState title="No Time-of-Day Data" description="Not enough sessions to compute time-of-day patterns" />;
  }

  // Build lookup map
  const lookup = new Map<string, TimeOfDayCell>();
  for (const c of cells) {
    lookup.set(`${c.dayOfWeek}:${c.hour}`, c);
  }

  const maxAbs = Math.max(...cells.map((c) => Math.abs(c.avgNetPnl)), 1);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th
              style={{
                padding: 'var(--space-1)',
                fontSize: 9,
                fontFamily: 'var(--font-ui)',
                color: 'var(--text-dim)',
                width: 40,
              }}
            />
            {HOURS.map((h) => (
              <th
                key={h}
                style={{
                  padding: '2px 4px',
                  fontSize: 9,
                  fontFamily: 'var(--font-data)',
                  color: 'var(--text-dim)',
                  fontWeight: 400,
                }}
              >
                {String(h).padStart(2, '0')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAYS.map((day, dow) => (
            <tr key={dow}>
              <td
                style={{
                  padding: 'var(--space-1)',
                  fontSize: 9,
                  fontFamily: 'var(--font-data)',
                  color: 'var(--text-dim)',
                  textAlign: 'right',
                  paddingRight: 6,
                }}
              >
                {day}
              </td>
              {HOURS.map((hour) => {
                const cell = lookup.get(`${dow}:${hour}`);
                const avgNetPnl = cell?.avgNetPnl ?? 0;
                const sessionCount = cell?.sessionCount ?? 0;
                const winRate = cell?.winRate ?? 0;
                const netPnl = cell?.netPnl ?? 0;

                return (
                  <td
                    key={hour}
                    title={
                      cell
                        ? `${day} ${String(hour).padStart(2, '0')}:00
${sessionCount} sessions | WR ${(winRate * 100).toFixed(0)}%
Avg: ${formatCurrency(avgNetPnl)} | Total: ${formatCurrency(netPnl)}`
                        : `${day} ${String(hour).padStart(2, '0')}:00 — No data`
                    }
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 2,
                      background: cell ? cellColor(avgNetPnl, maxAbs) : 'var(--bg-surface)',
                      opacity: cell ? 0.9 : 0.3,
                      cursor: cell ? 'pointer' : 'default',
                      transition: 'transform 80ms ease-out',
                    }}
                    onMouseEnter={(e) => {
                      if (cell) (e.target as HTMLElement).style.transform = 'scale(1.4)';
                    }}
                    onMouseLeave={(e) => {
                      (e.target as HTMLElement).style.transform = 'scale(1)';
                    }}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
