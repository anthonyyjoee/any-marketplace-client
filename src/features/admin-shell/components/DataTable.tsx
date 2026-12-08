'use client';

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { nextSort, sortState } from '../table-params';
import type { SortState } from '../table-params';

export type DataTableColumn<Row> = {
  key: string;
  /** Already translated. */
  header: string;
  cell: (row: Row) => ReactNode;
  /** The API's sort values for this column, in the order header presses go through them. */
  sorts?: readonly string[];
  /** Numbers and row actions line up at the end. */
  align?: 'start' | 'end';
};

type DataTableProps<Row> = {
  /** Names the table for screen readers. */
  caption: string;
  columns: readonly DataTableColumn<Row>[];
  /** Undefined while the first page loads. */
  rows: readonly Row[] | undefined;
  rowKey: (row: Row) => string;
  sort?: string;
  onSortChange?: (sort: string) => void;
  emptyMessage: string;
};

const SORT_ICONS: Record<SortState, typeof ArrowUp> = {
  ascending: ArrowUp,
  descending: ArrowDown,
  none: ArrowUpDown,
};

/** A list of records with sortable columns. Sorting itself is the API's job. */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  emptyMessage,
}: DataTableProps<Row>) {
  const t = useTranslations('admin.table');
  const alignClass = (align: DataTableColumn<Row>['align']) =>
    align === 'end' ? 'text-end' : 'text-start';

  function renderHeader(column: DataTableColumn<Row>) {
    if (!column.sorts || !onSortChange) return column.header;
    const columnSorts = column.sorts;
    const Icon = SORT_ICONS[sortState(sort, columnSorts)];
    const next = nextSort(sort, columnSorts);
    return (
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-sm font-medium outline-ring hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={() => next && onSortChange(next)}
      >
        {column.header}
        <Icon aria-hidden className="size-4" />
      </button>
    );
  }

  function renderMessageRow(message: string) {
    return (
      <tr>
        <td colSpan={columns.length} className="px-3 py-6 text-center text-muted-foreground">
          {message}
        </td>
      </tr>
    );
  }

  let body: ReactNode;
  if (rows === undefined) body = renderMessageRow(t('loading'));
  else if (rows.length === 0) body = renderMessageRow(emptyMessage);
  else {
    body = rows.map((row) => (
      <tr key={rowKey(row)} className="border-t border-border">
        {columns.map((column) => (
          <td key={column.key} className={cn('px-3 py-2 align-middle', alignClass(column.align))}>
            {column.cell(row)}
          </td>
        ))}
      </tr>
    ));
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm" aria-busy={rows === undefined || undefined}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                aria-sort={column.sorts ? sortState(sort, column.sorts) : undefined}
                className={cn('px-3 py-2 font-medium whitespace-nowrap', alignClass(column.align))}
              >
                {renderHeader(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{body}</tbody>
      </table>
    </div>
  );
}
