import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import * as api from '../products.api';
import type { AdminProduct } from '../products.api';
import { buildProduct, buildVariant } from '../products.fixtures';
import { VariantTable } from './VariantTable';

vi.mock('../products.api');

const small = buildVariant({ sku: 'KOPI-250', optionValues: { size: '250g' }, stock: 12 });
const large = buildVariant({
  sku: 'KOPI-1KG',
  optionValues: { size: '1kg' },
  price: 400_000,
  stock: 3,
  weightG: 1000,
});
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

const cell = (column: string, variant: string) =>
  screen.getByRole('textbox', { name: `${column}, ${variant}` });
const save = () => userEvent.click(screen.getByRole('button', { name: 'Save variants' }));

function renderTable(product: AdminProduct = coffee) {
  renderWithProviders(<VariantTable product={product} />);
}

async function retype(input: HTMLElement, value: string) {
  await userEvent.clear(input);
  await userEvent.type(input, value);
}

describe('VariantTable', () => {
  it('shows every variant as a row and saves only once something changed', async () => {
    renderTable();

    expect(cell('SKU', '250 g')).toHaveValue('KOPI-250');
    expect(cell('Price (Rp)', '1 kg')).toHaveValue('400000');
    expect(cell('Weight (g)', '1 kg')).toHaveValue('1000');
    expect(screen.getByRole('checkbox', { name: 'Same for every variant' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'On sale, 1 kg' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Save variants' })).toBeDisabled();

    await userEvent.click(screen.getByRole('checkbox', { name: 'On sale, 1 kg' }));
    expect(screen.getByRole('button', { name: 'Save variants' })).toBeEnabled();
  });

  it('saves every changed field of every row in one request', async () => {
    vi.mocked(api.saveVariants).mockResolvedValue({
      ...coffee,
      variants: [
        { ...small, price: 135_000, compareAtPrice: 150_000 },
        { ...large, stock: 10, isActive: false },
      ],
    });
    renderTable();

    await retype(cell('Price (Rp)', '250 g'), '135.000');
    await userEvent.type(cell('Compare-at price (Rp)', '250 g'), '150000');
    await retype(cell('Stock', '1 kg'), '10');
    await userEvent.click(screen.getByRole('checkbox', { name: 'On sale, 1 kg' }));
    await save();

    expect(await screen.findByText('Saved.')).toBeInTheDocument();
    expect(api.saveVariants).toHaveBeenCalledWith(coffee.id, [
      { id: small.id, price: 135_000, compareAtPrice: 150_000 },
      { id: large.id, isActive: false, stock: 10, expectedStock: 3 },
    ]);
    expect(cell('Price (Rp)', '250 g')).toHaveValue('135000');
    expect(screen.getByRole('button', { name: 'Save variants' })).toBeDisabled();
  });

  it('fills a column of every row at once', async () => {
    vi.mocked(api.saveVariants).mockResolvedValue(coffee);
    renderTable();

    await userEvent.type(screen.getByRole('textbox', { name: 'Stock to apply' }), '50');
    await userEvent.click(screen.getByRole('button', { name: 'Apply to all variants' }));

    expect(screen.getByText('Applied to 2 variants. Check the table, then save.')).toBeVisible();
    expect(cell('Stock', '250 g')).toHaveValue('50');
    expect(cell('Stock', '1 kg')).toHaveValue('50');
    expect(cell('Price (Rp)', '1 kg')).toHaveValue('400000');

    await save();
    await waitFor(() =>
      expect(api.saveVariants).toHaveBeenCalledWith(coffee.id, [
        { id: small.id, stock: 50, expectedStock: 12 },
        { id: large.id, stock: 50, expectedStock: 3 },
      ]),
    );
  });

  it('fills only the rows of the chosen option values', async () => {
    const value = (key: string, label: string) => ({ key, label: { id: label, en: label } });
    const phone = buildProduct({
      options: [
        {
          key: 'tipe',
          name: { id: 'Tipe', en: 'Type' },
          splitsStock: true,
          values: [value('base', 'Base'), value('pro', 'Pro')],
        },
        {
          key: 'storage',
          name: { id: 'Storage', en: 'Storage' },
          splitsStock: true,
          values: [value('128gb', '128GB'), value('256gb', '256GB')],
        },
      ],
      variants: ['base', 'pro'].flatMap((tipe) =>
        ['128gb', '256gb'].map((storage) => buildVariant({ optionValues: { tipe, storage } })),
      ),
    });
    renderTable(phone);

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Tipe' }), 'Pro');
    await userEvent.type(screen.getByRole('textbox', { name: 'Price (Rp) to apply' }), '14500000');
    await userEvent.click(screen.getByRole('button', { name: 'Apply to 2 variants' }));

    expect(screen.getByText('Applied to 2 variants. Check the table, then save.')).toBeVisible();
    expect(cell('Price (Rp)', 'Pro / 128GB')).toHaveValue('14500000');
    expect(cell('Price (Rp)', 'Pro / 256GB')).toHaveValue('14500000');
    expect(cell('Price (Rp)', 'Base / 128GB')).toHaveValue('150000');

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Storage' }), '256GB');
    await userEvent.type(screen.getByRole('textbox', { name: 'Stock to apply' }), '3');
    await userEvent.click(screen.getByRole('button', { name: 'Apply to 1 variant' }));

    expect(cell('Stock', 'Pro / 256GB')).toHaveValue('3');
    expect(cell('Stock', 'Pro / 128GB')).toHaveValue('12');
  });

  it('puts the rows of a chosen value on or off sale at once', async () => {
    vi.mocked(api.saveVariants).mockResolvedValue(coffee);
    renderTable();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Ukuran' }), '1 kg');
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'On sale to apply' }),
      'Off sale',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Apply to 1 variant' }));

    expect(screen.getByRole('checkbox', { name: 'On sale, 1 kg' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'On sale, 250 g' })).toBeChecked();
    expect(screen.getByRole('combobox', { name: 'On sale to apply' })).toHaveValue('keep');

    await save();
    await waitFor(() =>
      expect(api.saveVariants).toHaveBeenCalledWith(coffee.id, [
        { id: small.id },
        { id: large.id, isActive: false },
      ]),
    );
  });

  it('adds to or takes from each row, by an amount or a percentage of prices', async () => {
    renderTable();
    const mode = screen.getByRole('combobox', { name: 'Change' });

    await userEvent.selectOptions(mode, 'Increase by');
    expect(screen.queryByRole('textbox', { name: 'SKU to apply' })).not.toBeInTheDocument();
    await userEvent.type(screen.getByRole('textbox', { name: 'Stock to apply' }), '5');
    await userEvent.click(screen.getByRole('button', { name: 'Apply to all variants' }));

    expect(cell('Stock', '250 g')).toHaveValue('17');
    expect(cell('Stock', '1 kg')).toHaveValue('8');

    await userEvent.selectOptions(mode, 'Decrease by');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'By' }), 'Percent (%)');
    expect(screen.queryByRole('textbox', { name: 'Stock to apply' })).not.toBeInTheDocument();
    expect(
      screen.getByText('Prices changed by a percent round to the nearest Rp 100.'),
    ).toBeVisible();
    await userEvent.type(screen.getByRole('textbox', { name: 'Price (Rp) to apply' }), '12,5');
    await userEvent.click(screen.getByRole('button', { name: 'Apply to all variants' }));

    expect(cell('Price (Rp)', '250 g')).toHaveValue('131300');
    expect(cell('Price (Rp)', '1 kg')).toHaveValue('350000');
  });

  it('saves stock only if an order hasn’t changed it, then retries from the new stock', async () => {
    vi.mocked(api.saveVariants)
      .mockRejectedValueOnce(
        new ApiError(409, {
          error: {
            code: 'STOCK_CHANGED',
            message: 'Changed',
            details: { variants: [{ id: small.id, stock: 11 }] },
          },
        }),
      )
      .mockResolvedValueOnce({ ...coffee, variants: [{ ...small, stock: 20 }, large] });
    renderTable();

    await retype(cell('Stock', '250 g'), '20');
    await save();

    await waitFor(() =>
      expect(cell('Stock', '250 g')).toHaveAccessibleDescription(
        'The stock just changed to 11, perhaps because of an order. Check it and save again.',
      ),
    );
    await save();

    expect(await screen.findByText('Saved.')).toBeInTheDocument();
    expect(api.saveVariants).toHaveBeenLastCalledWith(coffee.id, [
      { id: small.id, stock: 20, expectedStock: 11 },
      { id: large.id },
    ]);
  });

  it('shows a taken SKU on its row', async () => {
    vi.mocked(api.saveVariants).mockRejectedValue(
      new ApiError(409, {
        error: {
          code: 'SKU_TAKEN',
          message: 'Taken',
          details: [{ path: 'body.variants.1.sku', message: 'Taken' }],
        },
      }),
    );
    renderTable();

    await retype(cell('SKU', '1 kg'), 'gayo-250');
    await save();

    await waitFor(() =>
      expect(cell('SKU', '1 kg')).toHaveAccessibleDescription(
        'Another variant already uses this SKU. Choose another one.',
      ),
    );
    expect(api.saveVariants).toHaveBeenCalledWith(coffee.id, [
      { id: small.id },
      { id: large.id, sku: 'GAYO-250' },
    ]);
  });

  it('checks each row before saving', async () => {
    renderTable();

    await userEvent.type(cell('Compare-at price (Rp)', '250 g'), '100');
    await retype(cell('Stock', '1 kg'), '2,5');
    await save();

    expect(cell('Compare-at price (Rp)', '250 g')).toHaveAccessibleDescription(
      'The compare-at price must be higher than the price.',
    );
    expect(cell('Stock', '1 kg')).toHaveAccessibleDescription('Enter a whole number, e.g. 150000.');
    expect(api.saveVariants).not.toHaveBeenCalled();
  });

  it('shares one weight and size when every variant has the same', async () => {
    const same = { ...coffee, variants: [small, { ...large, weightG: 250 }] };
    vi.mocked(api.saveVariants).mockResolvedValue(same);
    renderTable(same);

    expect(screen.getByRole('checkbox', { name: 'Same for every variant' })).toBeChecked();
    expect(screen.queryByRole('columnheader', { name: 'Weight (g)' })).not.toBeInTheDocument();
    await retype(screen.getByRole('textbox', { name: 'Weight (g)' }), '300');
    await userEvent.type(screen.getByRole('textbox', { name: 'Length (cm)' }), '20');
    await save();

    await waitFor(() =>
      expect(api.saveVariants).toHaveBeenCalledWith(coffee.id, [
        { id: small.id, weightG: 300, lengthCm: 20 },
        { id: large.id, weightG: 300, lengthCm: 20 },
      ]),
    );
  });

  it('checks the shared weight once', async () => {
    renderTable({ ...coffee, variants: [small, { ...large, weightG: 250 }] });

    await userEvent.clear(screen.getByRole('textbox', { name: 'Weight (g)' }));
    await save();

    expect(screen.getByRole('textbox', { name: 'Weight (g)' })).toHaveAccessibleDescription(
      'This field is required.',
    );
    expect(api.saveVariants).not.toHaveBeenCalled();
  });

  it('gives each variant its own weight once sharing is switched off', async () => {
    const same = { ...coffee, variants: [small, { ...large, weightG: 250 }] };
    vi.mocked(api.saveVariants).mockResolvedValue(same);
    renderTable(same);

    await retype(screen.getByRole('textbox', { name: 'Weight (g)' }), '300');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Same for every variant' }));

    expect(cell('Weight (g)', '250 g')).toHaveValue('300');
    await retype(cell('Weight (g)', '1 kg'), '1200');
    await save();

    await waitFor(() =>
      expect(api.saveVariants).toHaveBeenCalledWith(coffee.id, [
        { id: small.id, weightG: 300 },
        { id: large.id, weightG: 1200 },
      ]),
    );
    expect(screen.getByRole('checkbox', { name: 'Same for every variant' })).not.toBeChecked();
  });

  it('has no stock, weight or size for a digital product, and no fill-in for one variant', () => {
    renderTable(buildProduct({ type: 'digital', digitalDelivery: 'file' }));

    expect(cell('Price (Rp)', 'Main variant')).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Stock' })).not.toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Weight (g)' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Fill in at once' })).not.toBeInTheDocument();
  });
});
