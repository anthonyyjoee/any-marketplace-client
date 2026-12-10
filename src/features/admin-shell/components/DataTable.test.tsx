import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { DataTable } from './DataTable';
import type { DataTableColumn } from './DataTable';

type Row = { id: string; name: string; stock: number };

const columns: DataTableColumn<Row>[] = [
  { key: 'name', header: 'Name', cell: (row) => row.name, sorts: ['name:asc'] },
  {
    key: 'updated',
    header: 'Updated',
    cell: () => 'today',
    sorts: ['updatedAt:desc', 'updatedAt:asc'],
  },
  { key: 'stock', header: 'Stock', cell: (row) => row.stock, align: 'end' },
];
const rows: Row[] = [
  { id: 'a', name: 'Kopi Gayo', stock: 4 },
  { id: 'b', name: 'Teh Melati', stock: 0 },
];

function renderTable(props: { rows?: Row[]; sort?: string; onSortChange?: () => void } = {}) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <DataTable
        caption="Products"
        columns={columns}
        rows={'rows' in props ? props.rows : rows}
        rowKey={(row) => row.id}
        sort={props.sort}
        onSortChange={props.onSortChange}
        emptyMessage="No products yet"
      />
    </NextIntlClientProvider>,
  );
}

describe('DataTable', () => {
  it('shows a row per record under the column headers', () => {
    renderTable();

    const table = screen.getByRole('table', { name: 'Products' });
    const [, first] = within(table).getAllByRole('row');
    expect(within(table).getByRole('columnheader', { name: 'Stock' })).toBeInTheDocument();
    expect(first).toHaveTextContent('Kopi Gayo');
  });

  it('marks the sorted column and asks for the next order when a header is pressed', async () => {
    const onSortChange = vi.fn();
    renderTable({ sort: 'updatedAt:desc', onSortChange });

    expect(screen.getByRole('columnheader', { name: 'Updated' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(screen.getByRole('button', { name: 'Updated' }));
    await userEvent.click(screen.getByRole('button', { name: 'Name' }));

    expect(onSortChange).toHaveBeenNthCalledWith(1, 'updatedAt:asc');
    expect(onSortChange).toHaveBeenNthCalledWith(2, 'name:asc');
  });

  it('has no sort buttons when the list cannot be sorted', () => {
    renderTable();

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('says when it is loading and when there is nothing to show', () => {
    const { unmount } = renderTable({ rows: undefined });
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    unmount();

    renderTable({ rows: [] });
    expect(screen.getByText('No products yet')).toBeInTheDocument();
  });

  it('ticks rows one by one or all at once, skipping rows that cannot be picked', async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <DataTable
          caption="Products"
          columns={columns}
          rows={rows}
          rowKey={(row) => row.id}
          emptyMessage="No products yet"
          selection={{
            selected: new Set(),
            onChange,
            rowLabel: (row) => `Select ${row.name}`,
            canSelect: (row) => row.stock > 0,
          }}
        />
      </NextIntlClientProvider>,
    );

    expect(screen.queryByRole('checkbox', { name: 'Select Teh Melati' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Kopi Gayo' }));
    expect(onChange).toHaveBeenLastCalledWith(new Set(['a']));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all on this page' }));
    expect(onChange).toHaveBeenLastCalledWith(new Set(['a']));

    rerender(
      <NextIntlClientProvider locale="en" messages={en}>
        <DataTable
          caption="Products"
          columns={columns}
          rows={rows}
          rowKey={(row) => row.id}
          emptyMessage="No products yet"
          selection={{
            selected: new Set(['a']),
            onChange,
            rowLabel: (row) => `Select ${row.name}`,
            canSelect: (row) => row.stock > 0,
          }}
        />
      </NextIntlClientProvider>,
    );
    expect(screen.getByRole('checkbox', { name: 'Select all on this page' })).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all on this page' }));
    expect(onChange).toHaveBeenLastCalledWith(new Set());
  });
});
