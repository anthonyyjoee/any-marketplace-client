import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { TablePagination } from './TablePagination';

function renderPagination(page: number, totalPages: number, total: number) {
  const onPageChange = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <TablePagination
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={onPageChange}
      />
    </NextIntlClientProvider>,
  );
  return onPageChange;
}

describe('TablePagination', () => {
  it('says where the list is and moves a page at a time', async () => {
    const onPageChange = renderPagination(2, 3, 45);

    expect(screen.getByRole('navigation', { name: 'Pages' })).toHaveTextContent(
      'Page 2 of 3 · 45 items',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(onPageChange.mock.calls).toEqual([[1], [3]]);
  });

  it('cannot go before the first page or past the last', () => {
    renderPagination(1, 1, 1);

    expect(screen.getByText('Page 1 of 1 · 1 item')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('shows one page for an empty list', () => {
    renderPagination(1, 0, 0);

    expect(screen.getByText('Page 1 of 1 · 0 items')).toBeInTheDocument();
  });
});
