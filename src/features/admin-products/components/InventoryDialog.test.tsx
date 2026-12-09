import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import * as api from '../products.api';
import { buildProduct, buildVariant } from '../products.fixtures';
import { InventoryDialog } from './InventoryDialog';

vi.mock('../products.api');

const small = buildVariant({ sku: 'KOPI-250', optionValues: { size: '250g' }, stock: 12 });
const large = buildVariant({ sku: 'KOPI-1KG', optionValues: { size: '1kg' }, price: 400_000 });
const coffee = buildProduct({
  options: [
    {
      key: 'size',
      name: { id: 'Ukuran', en: 'Size' },
      splitsStock: true,
      values: [
        { key: '250g', label: { id: '250 g', en: '250 g' } },
        { key: '1kg', label: { id: '1 kg', en: '1 kg' } },
      ],
    },
  ],
  variants: [small, large],
});

beforeEach(() => {
  vi.mocked(api.fetchProduct).mockResolvedValue(coffee);
});

function open() {
  renderWithProviders(<InventoryDialog productId={coffee.id} name="Kopi Gayo" onClose={vi.fn()} />);
}

describe('InventoryDialog', () => {
  it('shows only prices and stock of every variant', async () => {
    open();

    expect(await screen.findByRole('textbox', { name: 'Stock, 250 g' })).toHaveValue('12');
    expect(screen.getByRole('textbox', { name: 'Price (Rp), 1 kg' })).toHaveValue('400000');
    expect(screen.queryByRole('columnheader', { name: 'SKU' })).not.toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Weight (g)' })).not.toBeInTheDocument();
  });

  it('saves the changed prices in one request', async () => {
    vi.mocked(api.saveVariants).mockResolvedValue({
      ...coffee,
      variants: [{ ...small, price: 140_000 }, large],
    });
    open();
    const price = await screen.findByRole('textbox', { name: 'Price (Rp), 250 g' });

    await userEvent.clear(price);
    await userEvent.type(price, '140000');
    await userEvent.click(screen.getByRole('button', { name: 'Save variants' }));

    expect(await screen.findByText('Saved.')).toBeInTheDocument();
    expect(api.saveVariants).toHaveBeenCalledWith(coffee.id, [
      { id: small.id, price: 140_000, compareAtPrice: null },
      { id: large.id },
    ]);
  });

  it('shows other failures above the table', async () => {
    vi.mocked(api.saveVariants).mockRejectedValue(new TypeError('Failed to fetch'));
    open();
    const stock = await screen.findByRole('textbox', { name: 'Stock, 250 g' });

    await userEvent.type(stock, '0');
    await userEvent.click(screen.getByRole('button', { name: 'Save variants' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent("Can't reach the server."),
    );
  });

  it('says why the product could not be loaded', async () => {
    vi.mocked(api.fetchProduct).mockRejectedValue(
      new ApiError(404, { error: { code: 'NOT_FOUND', message: 'Gone' } }),
    );
    open();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't find what you were looking for.",
    );
  });
});
