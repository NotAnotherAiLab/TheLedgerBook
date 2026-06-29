import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTradeStore } from '@/store/useTradeStore';
import { pnlHeatmapColor } from '@/utils/chartColors';
import { formatCurrency } from '@/utils/formatters';
import type { DailyStats } from '@/types';
import EmptyState from '@/components/common/EmptyState';

interface PnlHeatmapCalendarProps {
  stats: DailyStats[];
}

export default function PnlHeatmapCalendar({ stats }: PnlHeatmapCalendarProps) {
  const navigate = useNavigate();
  const setSelectedDay = useTradeStore((s) => s.setSelectedDay);

  const { weeks, monthLabels } = useMemo(() => {
    if (stats.length === 0) return { weeks: [], monthLabels: [] as string[] };

    // Build a map of date → stats
    const map = new Map<string, DailyStats>();
    for (const s of stats) {
      map.set(s.date, s);
    }

    // Find date range
    const dates = stats.map((s) => s.date).sort();
    const firstDate = new Date(dates[0] + 'T00:00:00');
    const lastDate = new Date(dates[dates.length - 1] + 'T00:00:00');

    // Back up to Sunday
    const start = new Date(firstDate);
    start.setDate(start.getDate() - start.getDay());

    // Forward to Saturday
    const end = new Date(lastDate);
    end.setDate(end.getDate() + (6 - end.getDay()));

    const weeksArr: { date: string; value: number; sessions: number; winRate: number }[][] = [];
    let currentWeek: { date: string; value: number; sessions: number; winRate: number }[] = [];
    const labels: string[] = [];
    let lastMonth = -1;

    const d = new Date(start);
    let col = 0;

    while (d <= end) {
      const dateStr = d.toISOString().slice(0, 10);
      const dayStats = map.get(dateStr);
      const month = d.getMonth();

      if (month !== lastMonth) {
        labels.push(d.toLocaleDateString('en-US', { month: 'short' }));
        lastMonth = month;
      }

      currentWeek.push({
        date: dateStr,
        value: dayStats?.netPnl ?? 0,
        sessions: dayStats?.sessionCount ?? 0,
        winRate: dayStats?.winRate ?? 0,
      });

      col++;
      if (col === 7) {
        weeksArr.push(currentWeek);
        currentWeek = [];
        col = 0;
      }

      d.setDate(d.getDate() + 1);
    }

    if (currentWeek.length > 0) weeksArr.push(currentWeek);

    return { weeks: weeksArr, monthLabels: labels };
  }, [stats]);

  if (stats.length === 0) {
    return (
      <EmptyState
        title="No Calendar Data"
        description="Import a CSV to see your PnL heatmap"
      />
    );
  }

  const handleDayClick = (date: string) => {
    setSelectedDay(date);
    navigate('/calendar');
  };

  return (
    <div>
      {/* Month labels */}
      <div style={{ display: 'flex', marginBottom: 4, marginLeft: 28 }}>
        {monthLabels.map((m, i) => (
          <span
            key={i}
            style={{
              fontSize: 10,
              fontFamily: 'var(--font-ui)',
              color: 'var(--text-dim)',
              marginRight: 8,
            }}
          >
            {m}
          </span>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 3 }}>
        {/* Day labels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginRight: 4 }}>
          {['', 'M', '', 'W', '', 'F', ''].map((label, i) => (
            <span
              key={i}
              style={{
                width: 20,
                height: 14,
                fontSize: 9,
                fontFamily: 'var(--font-ui)',
                color: 'var(--text-dim)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Weeks grid */}
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {week.map((day) => (
              <div
                key={day.date}
                title={`${day.date}: ${formatCurrency(day.value)} (${day.sessions} sessions)`}
                onClick={() => handleDayClick(day.date)}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 2,
                  background: pnlHeatmapColor(day.value),
                  cursor: 'pointer',
                  transition: 'transform 80ms ease-out',
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.transform = 'scale(1.4)';
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.transform = 'scale(1)';
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
