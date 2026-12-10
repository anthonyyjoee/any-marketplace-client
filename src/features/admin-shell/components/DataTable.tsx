'use client';

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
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

/** Lets rows be ticked for an action on many at once. Keys are `rowKey` values. */
export type RowSelection<Row> = {
  selected: ReadonlySet<string>;
  onChange: (selected: ReadonlySet<string>) => void;
  /** The accessible name of a row's checkbox, such as "Select Kopi Gayo". */
  rowLabel: (row: Row) => string;
  /** Rows the action can't apply to show no checkbox. */
  canSelect?: (row: Row) => boolean;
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
  selection?: RowSelection<Row>;
};

/** The "select all" box: ticked when every row is, half-ticked when some are. */
function SelectAllBox({
  label,
  checked,
  indeterminate,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      className="size-4 accent-primary"
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
    />
  );
}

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
  selection,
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

  const columnCount = columns.length + (selection ? 1 : 0);
  const selectableKeys = selection
    ? (rows ?? []).filter((row) => selection.canSelect?.(row) ?? true).map(rowKey)
    : [];
  const selectedCount = selectableKeys.filter((key) => selection?.selected.has(key)).length;

  function toggleRow(key: string, checked: boolean) {
    if (!selection) return;
    const next = new Set(selection.selected);
    if (checked) next.add(key);
    else next.delete(key);
    selection.onChange(next);
  }

  function toggleAll(checked: boolean) {
    if (!selection) return;
    const next = new Set(selection.selected);
    for (const key of selectableKeys) {
      if (checked) next.add(key);
      else next.delete(key);
    }
    selection.onChange(next);
  }

  function renderMessageRow(message: string) {
    return (
      <tr>
        <td colSpan={columnCount} className="px-3 py-6 text-center text-muted-foreground">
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
        {selection ? (
          <td className="w-10 px-3 py-2 align-middle">
            {(selection.canSelect?.(row) ?? true) ? (
              <input
                type="checkbox"
                className="size-4 accent-primary"
                aria-label={selection.rowLabel(row)}
                checked={selection.selected.has(rowKey(row))}
                onChange={(event) => toggleRow(rowKey(row), event.target.checked)}
              />
            ) : null}
          </td>
        ) : null}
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
            {selection ? (
              <th scope="col" className="w-10 px-3 py-2">
                <SelectAllBox
                  label={t('selectAll')}
                  checked={selectableKeys.length > 0 && selectedCount === selectableKeys.length}
                  indeterminate={selectedCount > 0 && selectedCount < selectableKeys.length}
                  disabled={selectableKeys.length === 0}
                  onChange={toggleAll}
                />
              </th>
            ) : null}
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
