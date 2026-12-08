import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import * as api from '../products.api';
import type { AdminProduct } from '../products.api';
import { buildProduct, buildVariant } from '../products.fixtures';
import { InventoryDialog } from './InventoryDialog';

vi.mock('../products.api');

const small = buildVariant({ sku: 'KOPI-250', optionValues: { size: '250g' }, stock: 12 });
const large = buildVariant({
  sku: 'KOPI-1KG',
  optionValues: { size: '1kg' },
  price: 400_000,
  isActive: false,
});
const coffee = buildProduct({
  options: [
    {
      key: 'size',
      name: { id: 'Ukuran', en: 'Size' },
      values: [
        { key: '250g', label: { id: '250 g', en: '250 g' } },
        { key: '1kg', label: { id: '1 kg', en: '1 kg' } },
      ],
    },
  ],
  variants: [small, large],
});
const ref = { productId: coffee.id, variantId: small.id };

function withSmall(changes: Partial<typeof small>): AdminProduct {
  return { ...coffee, variants: [{ ...small, ...changes }, large] };
}

beforeEach(() => {
  vi.mocked(api.fetchProduct).mockResolvedValue(coffee);
});

async function openSmall(product = coffee) {
  vi.mocked(api.fetchProduct).mockResolvedValue(product);
  renderWithProviders(
    <InventoryDialog productId={product.id} name="Kopi Gayo" onClose={vi.fn()} />,
  );
  return within(await screen.findByRole('form', { name: '250 g' }));
}

describe('InventoryDialog', () => {
  it('lists every variant, marking the switched-off ones', async () => {
    await openSmall();

    const largeForm = screen.getByRole('form', { name: '1 kg' });
    expect(largeForm).toHaveTextContent('KOPI-1KG');
    expect(largeForm).toHaveTextContent('Switched off');
  });

  it('saves a new price without touching the stock', async () => {
    vi.mocked(api.setVariantPrice).mockResolvedValue(
      withSmall({ price: 135_000, compareAtPrice: 150_000 }),
    );
    const form = await openSmall();

    await userEvent.clear(form.getByLabelText('Price (Rp)'));
    await userEvent.type(form.getByLabelText('Price (Rp)'), '135.000');
    await userEvent.type(form.getByLabelText('Compare-at price (Rp)'), '150000');
    await userEvent.click(form.getByRole('button', { name: 'Save' }));

    expect(await form.findByRole('status')).toHaveTextContent('Saved.');
    expect(api.setVariantPrice).toHaveBeenCalledWith(ref, {
      price: 135_000,
      compareAtPrice: 150_000,
    });
    expect(api.setVariantStock).not.toHaveBeenCalled();
    expect(form.getByLabelText('Price (Rp)')).toHaveValue('135000');
  });

  it('saves stock only if a sale hasn’t changed it, then retries from the new stock', async () => {
    vi.mocked(api.setVariantStock)
      .mockRejectedValueOnce(
        new ApiError(409, {
          error: { code: 'STOCK_CHANGED', message: 'Changed', details: { stock: 11 } },
        }),
      )
      .mockResolvedValueOnce(withSmall({ stock: 20 }));
    const form = await openSmall();
    const stock = form.getByLabelText('Stock');

    await userEvent.clear(stock);
    await userEvent.type(stock, '20');
    await userEvent.click(form.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(stock).toHaveAccessibleDescription(
        'The stock just changed to 11, perhaps because of an order. Check it and save again.',
      ),
    );
    expect(api.setVariantStock).toHaveBeenLastCalledWith(ref, { stock: 20, expectedStock: 12 });

    await userEvent.click(form.getByRole('button', { name: 'Save' }));

    expect(await form.findByRole('status')).toHaveTextContent('Saved.');
    expect(api.setVariantStock).toHaveBeenLastCalledWith(ref, { stock: 20, expectedStock: 11 });
  });

  it('needs a compare-at price above the price', async () => {
    const form = await openSmall();

    await userEvent.type(form.getByLabelText('Compare-at price (Rp)'), '100');
    await userEvent.click(form.getByRole('button', { name: 'Save' }));

    expect(form.getByLabelText('Compare-at price (Rp)')).toHaveAccessibleDescription(
      "Leave empty when there's no discount. The compare-at price must be higher than the price.",
    );
    expect(api.setVariantPrice).not.toHaveBeenCalled();
  });

  it('needs whole numbers', async () => {
    const form = await openSmall();

    await userEvent.clear(form.getByLabelText('Stock'));
    await userEvent.type(form.getByLabelText('Stock'), '2,5');
    await userEvent.click(form.getByRole('button', { name: 'Save' }));

    expect(form.getByLabelText('Stock')).toHaveAccessibleDescription(
      'Enter a whole number, e.g. 150000.',
    );
    expect(api.setVariantStock).not.toHaveBeenCalled();
  });

  it('shows other failures on the variant’s form', async () => {
    vi.mocked(api.setVariantPrice).mockRejectedValue(new TypeError('Failed to fetch'));
    const form = await openSmall();

    await userEvent.type(form.getByLabelText('Price (Rp)'), '0');
    await userEvent.click(form.getByRole('button', { name: 'Save' }));

    expect(await form.findByRole('alert')).toHaveTextContent("Can't reach the server.");
  });

  it('has no stock for a digital product', async () => {
    const ebook = buildProduct({ type: 'digital', digitalDelivery: 'file' });
    vi.mocked(api.fetchProduct).mockResolvedValue(ebook);
    renderWithProviders(<InventoryDialog productId={ebook.id} name="E-book" onClose={vi.fn()} />);

    expect(await screen.findByLabelText('Price (Rp)')).toBeInTheDocument();
    expect(screen.queryByLabelText('Stock')).not.toBeInTheDocument();
  });

  it('says why the product could not be loaded', async () => {
    vi.mocked(api.fetchProduct).mockRejectedValue(
      new ApiError(404, { error: { code: 'NOT_FOUND', message: 'Gone' } }),
    );
    renderWithProviders(
      <InventoryDialog productId={coffee.id} name="Kopi Gayo" onClose={vi.fn()} />,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't find what you were looking for.",
    );
  });
});
