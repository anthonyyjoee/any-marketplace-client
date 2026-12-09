import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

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

describe('ApplyToAll in the variant table', () => {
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

  it('shows the stock a variant shares with another, and changes the pool once', async () => {
    const value = (key: string) => ({ key, label: { id: key, en: key } });
    const whole = buildVariant({ optionValues: { grind: 'whole' }, stock: 7 });
    const ground = buildVariant({
      optionValues: { grind: 'ground' },
      stock: 7,
      stockPoolId: whole.stockPoolId,
    });
    const beans = buildProduct({
      options: [
        {
          key: 'grind',
          name: { id: 'Gilingan', en: 'Grind' },
          splitsStock: false,
          values: [value('whole'), value('ground')],
        },
      ],
      variants: [whole, ground],
    });
    vi.mocked(api.saveVariants).mockResolvedValue(beans);
    renderTable(beans);

    expect(cell('Stock', 'ground')).toHaveAttribute('readonly');
    expect(cell('Stock', 'ground')).toHaveAccessibleDescription('Shares stock with whole');
    expect(screen.getByText('Shared stock')).toHaveAttribute('aria-hidden');
    await retype(cell('Stock', 'whole'), '9');
    expect(cell('Stock', 'ground')).toHaveValue('9');

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Change' }), 'Increase by');
    await userEvent.type(screen.getByRole('textbox', { name: 'Stock to apply' }), '1');
    await userEvent.click(screen.getByRole('button', { name: 'Apply to all variants' }));

    expect(cell('Stock', 'whole')).toHaveValue('10');
    expect(cell('Stock', 'ground')).toHaveValue('10');
    await save();
    await waitFor(() =>
      expect(api.saveVariants).toHaveBeenCalledWith(beans.id, [
        { id: whole.id, stock: 10, expectedStock: 7 },
        { id: ground.id, stock: 10, expectedStock: 7 },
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
});
