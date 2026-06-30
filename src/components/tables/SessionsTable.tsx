import { useState, useMemo, Fragment } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table';
import type { TradeSession } from '@/types';
import {
  formatCurrency,
  formatDateTime,
  formatDuration,
  formatAssetLabel,
} from '@/utils/formatters';
import Tag from '@/components/common/Tag';
import EmptyState from '@/components/common/EmptyState';
import { useAiStore } from '@/store/useAiStore';
import AiGenerateButton from '@/components/ai/AiGenerateButton';
import { saveSessionAnnotation, getSessionAnnotation } from '@/db/queries';
import { useEffect } from 'react';
import type { SessionAnnotation } from '@/types';

interface SessionsTableProps {
  sessions: TradeSession[];
  onRowClick?: (session: TradeSession) => void;
}

const columnHelper = createColumnHelper<TradeSession>();

const COMMON_TAGS = ['FOMO', 'Revenge', 'A+ Setup', 'Chop', 'Trend Day', 'Overheld', 'Scalp', 'Swing', 'News'];

function TagEditor({ sessionId }: { sessionId: string }) {
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void getSessionAnnotation(sessionId).then((a) => {
      if (a) { setTags(a.tags); setNotes(a.notes); }
    });
  }, [sessionId]);

  const handleSave = () => {
    const annotation: SessionAnnotation = { sessionId, tags, notes, updatedAt: new Date().toISOString() };
    void saveSessionAnnotation(annotation);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleTag = (tag: string) => {
    setTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  };

  const addCustomTag = () => {
    const t = tagInput.trim().toUpperCase();
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t]);
    setTagInput('');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
        <span className="text-muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tags</span>
        <button className="hud-btn-ghost" onClick={handleSave} style={{ fontSize: 10, color: saved ? 'var(--color-profit)' : undefined }}>
          {saved ? '✓ Saved' : 'Save'}
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 'var(--space-2)' }}>
        {COMMON_TAGS.map((tag) => (
          <button key={tag} onClick={() => toggleTag(tag)}
            style={{
              padding: '1px 6px', fontSize: 9, fontFamily: 'var(--font-ui)', fontWeight: 600, letterSpacing: '0.06em',
              textTransform: 'uppercase', cursor: 'pointer',
              border: `1px solid ${tags.includes(tag) ? 'var(--accent-primary)' : 'var(--border-panel)'}`,
              borderRadius: 'var(--radius-sm)',
              background: tags.includes(tag) ? 'var(--accent-primary-glow)' : 'transparent',
              color: tags.includes(tag) ? 'var(--accent-primary)' : 'var(--text-dim)',
            }}
          >
            {tag}
          </button>
        ))}
        <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCustomTag()} placeholder="+ tag"
          style={{ width: 60, padding: '1px 4px', fontSize: 9, fontFamily: 'var(--font-ui)', background: 'var(--bg-surface)',
            border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none' }} />
      </div>
      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Session notes..." rows={2}
        style={{ width: '100%', padding: 'var(--space-2)', fontSize: 11, fontFamily: 'var(--font-ui)', background: 'var(--bg-surface)',
          border: '1px solid var(--border-panel)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', outline: 'none', resize: 'vertical' }} />
    </div>
  );
}

export default function SessionsTable({
  sessions,
  onRowClick,
}: SessionsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const aiCommentary = useAiStore((s) => s.sessionCommentary);
  const aiIsLoading = useAiStore((s) => s.isLoading);
  const aiIsConnected = useAiStore((s) => s.isConnected);
  const generateCommentary = useAiStore((s) => s.generateSessionCommentary);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor('asset', {
        header: 'Asset',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 12 }}>
            {formatAssetLabel(info.getValue())}
          </span>
        ),
        size: 70,
      }),
      columnHelper.accessor('side', {
        header: 'Dir',
        cell: (info) => (
          <Tag tone={info.getValue() === 'long' ? 'profit' : 'loss'}>
            {info.getValue().toUpperCase()}
          </Tag>
        ),
        size: 70,
      }),
      columnHelper.accessor('openTime', {
        header: 'Open',
        cell: (info) => (
          <span style={{ fontSize: 11, fontFamily: 'var(--font-data)', color: 'var(--text-secondary)' }}>
            {formatDateTime(info.getValue())}
          </span>
        ),
        size: 140,
      }),
      columnHelper.accessor('closeTime', {
        header: 'Close',
        cell: (info) => {
          const v = info.getValue();
          return (
            <span style={{ fontSize: 11, fontFamily: 'var(--font-data)', color: 'var(--text-secondary)' }}>
              {v ? formatDateTime(v) : '—'}
            </span>
          );
        },
        size: 140,
      }),
      columnHelper.accessor('duration', {
        header: 'Duration',
        cell: (info) => (
          <span style={{ fontSize: 11, fontFamily: 'var(--font-data)', color: 'var(--text-secondary)' }}>
            {formatDuration(info.getValue())}
          </span>
        ),
        size: 90,
      }),
      columnHelper.accessor('size', {
        header: 'Size',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11 }}>
            {info.getValue().toFixed(3)}
          </span>
        ),
        size: 70,
      }),
      columnHelper.accessor('openPrice', {
        header: 'Entry',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11 }}>
            ${info.getValue().toFixed(2)}
          </span>
        ),
        size: 90,
      }),
      columnHelper.accessor('closePrice', {
        header: 'Exit',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11 }}>
            ${info.getValue().toFixed(2)}
          </span>
        ),
        size: 90,
      }),
      columnHelper.accessor('grossPnl', {
        header: 'Gross PnL',
        cell: (info) => {
          const v = info.getValue();
          return (
            <span
              className="font-data"
              style={{
                fontSize: 11,
                color: v >= 0 ? 'var(--color-profit)' : 'var(--color-loss)',
              }}
            >
              {formatCurrency(v)}
            </span>
          );
        },
        size: 100,
      }),
      columnHelper.accessor('totalFees', {
        header: 'Fees',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
            {formatCurrency(info.getValue())}
          </span>
        ),
        size: 80,
      }),
      columnHelper.accessor('netPnl', {
        header: 'Net PnL',
        cell: (info) => {
          const v = info.getValue();
          return (
            <span
              className="font-data"
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: v >= 0 ? 'var(--color-profit)' : 'var(--color-loss)',
              }}
            >
              {formatCurrency(v)}
            </span>
          );
        },
        size: 100,
      }),
      columnHelper.accessor('rMultiple', {
        header: 'R',
        cell: (info) => {
          const v = info.getValue();
          return (
            <span
              className="font-data"
              style={{
                fontSize: 11,
                color: v >= 0 ? 'var(--color-profit)' : 'var(--color-loss)',
              }}
            >
              {v >= 0 ? '+' : ''}{v.toFixed(1)}R
            </span>
          );
        },
        size: 70,
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: sessions,
    columns,
    state: { sorting, columnFilters },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 50 },
    },
  });

  if (sessions.length === 0) {
    return (
      <EmptyState
        title="No Sessions"
        description="Import a CSV to see your trade sessions"
      />
    );
  }

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: 'var(--font-data)',
            fontSize: 11,
          }}
        >
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                <th style={{ width: 30 }}></th>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    style={{
                      padding: 'var(--space-2) var(--space-3)',
                      textAlign: 'left',
                      fontFamily: 'var(--font-ui)',
                      fontSize: 10,
                      fontWeight: 600,
                      color: 'var(--text-dim)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      borderBottom: '1px solid var(--border-panel)',
                      cursor: header.column.getCanSort() ? 'pointer' : 'default',
                      whiteSpace: 'nowrap',
                      position: 'sticky',
                      top: 0,
                      background: 'var(--bg-panel)',
                      zIndex: 1,
                    }}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {{
                      asc: ' ↑',
                      desc: ' ↓',
                    }[header.column.getIsSorted() as string] ?? ''}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const session = row.original;
              const isExpanded = expanded.has(session.sessionId);
              return (
                <Fragment key={row.id}>
                  <tr
                    onClick={() => {
                      toggleExpand(session.sessionId);
                      onRowClick?.(session);
                    }}
                    style={{
                      cursor: 'pointer',
                      transition: 'background 80ms ease-out',
                      borderBottom: '1px solid var(--border-panel)',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background =
                        'var(--bg-panel-raised)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background =
                        'transparent';
                    }}
                  >
                    <td
                      style={{
                        padding: 'var(--space-2)',
                        textAlign: 'center',
                        color: 'var(--text-dim)',
                        fontSize: 10,
                      }}
                    >
                      {isExpanded ? '▼' : '▶'}
                    </td>
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        style={{
                          padding: 'var(--space-2) var(--space-3)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                  {isExpanded && (
                    <tr>
                      <td colSpan={14} style={{ padding: 0 }}>
                        <div
                          style={{
                            padding: 'var(--space-4) var(--space-6)',
                            background: 'var(--bg-surface)',
                            borderBottom: '1px solid var(--border-panel)',
                          }}
                        >
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(4, 1fr)',
                              gap: 'var(--space-3)',
                              fontSize: 11,
                              marginBottom: 'var(--space-3)',
                            }}
                          >
                            <div>
                              <span className="text-muted">Session ID: </span>
                              <span className="font-data">{session.sessionId.slice(0, 8)}</span>
                            </div>
                            <div>
                              <span className="text-muted">Fills: </span>
                              <span>{session.trades.length}</span>
                            </div>
                            <div>
                              <span className="text-muted">MFE: </span>
                              <span className="text-profit">
                                {formatCurrency(session.maxFavorableExcursion)}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted">MAE: </span>
                              <span className="text-loss">
                                {formatCurrency(session.maxAdverseExcursion)}
                              </span>
                            </div>
                          </div>
                          {/* Underlying fills */}
                          <table
                            style={{
                              width: '100%',
                              borderCollapse: 'collapse',
                              fontSize: 10,
                              fontFamily: 'var(--font-data)',
                            }}
                          >
                            <thead>
                              <tr>
                                <th style={{ textAlign: 'left', padding: 2, color: 'var(--text-dim)' }}>Time</th>
                                <th style={{ textAlign: 'left', padding: 2, color: 'var(--text-dim)' }}>Side</th>
                                <th style={{ textAlign: 'right', padding: 2, color: 'var(--text-dim)' }}>Price</th>
                                <th style={{ textAlign: 'right', padding: 2, color: 'var(--text-dim)' }}>Size</th>
                                <th style={{ textAlign: 'right', padding: 2, color: 'var(--text-dim)' }}>Fee</th>
                                <th style={{ textAlign: 'right', padding: 2, color: 'var(--text-dim)' }}>Pnl</th>
                              </tr>
                            </thead>
                            <tbody>
                              {session.trades.map((t) => (
                                <tr key={t.id}>
                                  <td style={{ padding: 2, color: 'var(--text-secondary)' }}>
                                    {t.timestamp.toLocaleTimeString()}
                                  </td>
                                  <td style={{ padding: 2, color: t.side === 'buy' ? 'var(--color-profit)' : 'var(--color-loss)' }}>
                                    {t.side.toUpperCase()}
                                  </td>
                                  <td style={{ padding: 2, textAlign: 'right', color: 'var(--text-primary)' }}>
                                    ${t.price.toFixed(3)}
                                  </td>
                                  <td style={{ padding: 2, textAlign: 'right', color: 'var(--text-primary)' }}>
                                    {t.size.toFixed(3)}
                                  </td>
                                  <td style={{ padding: 2, textAlign: 'right', color: 'var(--text-secondary)' }}>
                                    {formatCurrency(t.fee)}
                                  </td>
                                  <td style={{
                                    padding: 2,
                                    textAlign: 'right',
                                    color: t.closedPnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)',
                                  }}>
                                    {formatCurrency(t.closedPnl)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {/* Tags & Notes */}
                          <div style={{ marginTop: 'var(--space-4)', borderTop: '1px solid var(--border-panel)', paddingTop: 'var(--space-3)' }}>
                            <TagEditor sessionId={session.sessionId} />
                          </div>
                          {/* AI Commentary */}
                          <div style={{ marginTop: 'var(--space-4)', borderTop: '1px solid var(--border-panel)', paddingTop: 'var(--space-3)' }}>
                            {aiCommentary[session.sessionId] ? (
                              <div>
                                <span className="text-muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>AI Commentary</span>
                                <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 'var(--space-1)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                  {aiCommentary[session.sessionId]}
                                </p>
                              </div>
                            ) : (
                              <AiGenerateButton
                                onClick={() => void generateCommentary(session.sessionId)}
                                isLoading={aiIsLoading}
                                isOffline={!aiIsConnected}
                                label="Generate AI Commentary"
                              />
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 'var(--space-3) 0',
          borderTop: '1px solid var(--border-panel)',
          marginTop: 'var(--space-2)',
        }}
      >
        <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>
          {table.getFilteredRowModel().rows.length} sessions
        </span>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <button
            className="hud-btn-ghost"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            style={{ fontSize: 11 }}
          >
            ‹ Prev
          </button>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)', padding: 'var(--space-2)' }}>
            {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
          </span>
          <button
            className="hud-btn-ghost"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            style={{ fontSize: 11 }}
          >
            Next ›
          </button>
        </div>
      </div>
    </div>
  );
}
