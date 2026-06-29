import { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import type { TradeRecord } from '@/types';
import {
  formatCurrency,
  formatDateTime,
  truncateTxHash,
} from '@/utils/formatters';
import EmptyState from '@/components/common/EmptyState';

interface RawTradesTableProps {
  trades: TradeRecord[];
}

const columnHelper = createColumnHelper<TradeRecord>();

export default function RawTradesTable({ trades }: RawTradesTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('timestamp', {
        header: 'Time',
        cell: (info) => (
          <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
            {formatDateTime(info.getValue())}
          </span>
        ),
        size: 130,
      }),
      columnHelper.accessor('asset', {
        header: 'Asset',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11 }}>
            {info.getValue().toUpperCase()}
          </span>
        ),
        size: 60,
      }),
      columnHelper.accessor('side', {
        header: 'Side',
        cell: (info) => (
          <span
            style={{
              fontSize: 10,
              fontWeight: 600,
              color: info.getValue() === 'buy' ? 'var(--color-profit)' : 'var(--color-loss)',
            }}
          >
            {info.getValue().toUpperCase()}
          </span>
        ),
        size: 50,
      }),
      columnHelper.accessor('direction', {
        header: 'Direction',
        cell: (info) => (
          <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
            {info.getValue()}
          </span>
        ),
        size: 100,
      }),
      columnHelper.accessor('price', {
        header: 'Price',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11 }}>
            ${info.getValue().toFixed(3)}
          </span>
        ),
        size: 80,
      }),
      columnHelper.accessor('size', {
        header: 'Size',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11 }}>
            {info.getValue().toFixed(4)}
          </span>
        ),
        size: 70,
      }),
      columnHelper.accessor('notional', {
        header: 'Notional',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11 }}>
            {formatCurrency(info.getValue())}
          </span>
        ),
        size: 90,
      }),
      columnHelper.accessor('fee', {
        header: 'Fee',
        cell: (info) => (
          <span className="font-data" style={{ fontSize: 11 }}>
            {formatCurrency(info.getValue())}
          </span>
        ),
        size: 70,
      }),
      columnHelper.accessor('closedPnl', {
        header: 'Closed PnL',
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
        size: 90,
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
        size: 90,
      }),
      columnHelper.accessor('crossed', {
        header: 'Crossed',
        cell: (info) => (
          <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>
            {info.getValue() ? '✓' : '—'}
          </span>
        ),
        size: 60,
      }),
      columnHelper.accessor('txHash', {
        header: 'Tx Hash',
        cell: (info) => {
          const hash = info.getValue();
          return (
            <span
              className="font-data"
              title={hash}
              style={{ fontSize: 10, color: 'var(--text-dim)', cursor: 'help' }}
            >
              {truncateTxHash(hash)}
            </span>
          );
        },
        size: 120,
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: trades,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 50 } },
  });

  if (trades.length === 0) {
    return (
      <EmptyState
        title="No Trades"
        description="Import a CSV to see your raw trade data"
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
            fontSize: 10,
          }}
        >
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    style={{
                      padding: 'var(--space-2) var(--space-2)',
                      textAlign: 'left',
                      fontFamily: 'var(--font-ui)',
                      fontSize: 9,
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
                      asc: '↑',
                      desc: '↓',
                    }[header.column.getIsSorted() as string] ?? ''}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                style={{
                  borderBottom: '1px solid var(--border-panel)',
                  transition: 'background 80ms ease-out',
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
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    style={{
                      padding: 'var(--space-1) var(--space-2)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: 'var(--space-3) 0',
          borderTop: '1px solid var(--border-panel)',
          marginTop: 'var(--space-2)',
        }}
      >
        <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>
          {table.getFilteredRowModel().rows.length} trades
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
