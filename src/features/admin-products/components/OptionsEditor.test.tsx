import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { showLanguage } from '@/test/localized';
import { renderWithProviders } from '@/test/render';

import * as api from '../products.api';
import { buildProduct } from '../products.fixtures';
import { OptionsEditor } from './OptionsEditor';

vi.mock('../products.api');

const size = {
  key: 'size',
  name: { id: 'Ukuran', en: 'Size' },
  splitsStock: true,
  values: [
    { key: '250g', label: { id: '250 g', en: '250 g' } },
    { key: '1kg', label: { id: '1 kg', en: '1 kg' } },
  ],
};

const textbox = (scope: HTMLElement, name: string) => within(scope).getByRole('textbox', { name });

describe('OptionsEditor', () => {
  it('adds an option with its values and saves it', async () => {
    const product = buildProduct();
    vi.mocked(api.setProductOptions).mockResolvedValue({ ...product, options: [size] });
    renderWithProviders(<OptionsEditor product={product} />);

    expect(
      screen.getByText('This product has no options yet, so it has a single variant.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save options' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Add option' }));
    const option = screen.getByRole('group', { name: 'Option 1' });
    await userEvent.type(textbox(option, 'Option name (Bahasa Indonesia)'), 'Ukuran');
    await showLanguage('Option name', 'English', option);
    await userEvent.type(textbox(option, 'Option name (English)'), 'Size');
    const ukuran = screen.getByRole('group', { name: 'Ukuran' });
    await userEvent.type(textbox(ukuran, 'Value 1 (Bahasa Indonesia)'), '250 g');
    await showLanguage('Value 1', 'English', ukuran);
    await userEvent.type(textbox(ukuran, 'Value 1 (English)'), '250 g');
    await userEvent.click(within(ukuran).getByRole('button', { name: 'Add a value to Ukuran' }));
    await userEvent.type(textbox(ukuran, 'Value 2 (Bahasa Indonesia)'), '1 kg');
    await showLanguage('Value 2', 'English', ukuran);
    await userEvent.type(textbox(ukuran, 'Value 2 (English)'), '1 kg');
    expect(screen.getByText('Makes 2 variants.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save options' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Options saved; the variants are updated.',
    );
    expect(api.setProductOptions).toHaveBeenCalledWith(product.id, [
      {
        key: 'ukuran',
        name: { id: 'Ukuran', en: 'Size' },
        splitsStock: true,
        values: [
          { key: '250-g', label: { id: '250 g', en: '250 g' } },
          { key: '1-kg', label: { id: '1 kg', en: '1 kg' } },
        ],
      },
    ]);
  });

  it('removes an option and a value', async () => {
    const product = buildProduct({ options: [size] });
    vi.mocked(api.setProductOptions).mockResolvedValue(product);
    renderWithProviders(<OptionsEditor product={product} />);

    const ukuran = screen.getByRole('group', { name: 'Ukuran' });
    await userEvent.click(
      within(ukuran).getByRole('button', { name: 'Remove Value 2 from Ukuran' }),
    );
    expect(
      within(ukuran).getByRole('button', { name: 'Remove Value 1 from Ukuran' }),
    ).toBeDisabled();
    expect(screen.getByText('Makes 1 variant.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove option Ukuran' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save options' }));

    await waitFor(() => expect(api.setProductOptions).toHaveBeenCalledWith(product.id, []));
  });

  it('lets the values of an option share one stock', async () => {
    const product = buildProduct({ options: [size] });
    vi.mocked(api.setProductOptions).mockResolvedValue(product);
    renderWithProviders(<OptionsEditor product={product} />);
    const own = screen.getByRole('checkbox', { name: 'Each value has its own stock' });

    expect(own).toBeChecked();
    expect(own).toHaveAccessibleDescription(/Saving adds their stock together/);
    await userEvent.click(own);
    await userEvent.click(screen.getByRole('button', { name: 'Save options' }));

    await waitFor(() =>
      expect(api.setProductOptions).toHaveBeenCalledWith(product.id, [
        expect.objectContaining({ key: 'size', splitsStock: false }),
      ]),
    );
  });

  it('has no stock choice for a digital product', () => {
    renderWithProviders(
      <OptionsEditor
        product={buildProduct({ type: 'digital', digitalDelivery: 'file', options: [size] })}
      />,
    );

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('stops at three options and warns about too many variants', () => {
    const many = (key: string) => ({
      key,
      name: { id: key, en: key },
      splitsStock: true,
      values: Array.from({ length: 5 }, (_, index) => ({
        key: `${key}-${index}`,
        label: { id: `${key} ${index}`, en: `${key} ${index}` },
      })),
    });
    renderWithProviders(
      <OptionsEditor product={buildProduct({ options: [many('a'), many('b'), many('c')] })} />,
    );

    expect(screen.getByRole('button', { name: 'Add option' })).toBeDisabled();
    expect(
      screen.getByText('These options make 125 variants; the most is 100. Remove some values.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save options' })).toBeDisabled();
  });

  it('checks the names before saving and shows what the API refused', async () => {
    vi.mocked(api.setProductOptions).mockRejectedValue(
      new ApiError(400, {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid',
          details: [{ path: 'body.options', message: 'Too many' }],
        },
      }),
    );
    renderWithProviders(<OptionsEditor product={buildProduct({ options: [size] })} />);
    const ukuran = screen.getByRole('group', { name: 'Ukuran' });

    await showLanguage('Value 2', 'English', ukuran);
    await userEvent.clear(textbox(ukuran, 'Value 2 (English)'));
    await userEvent.click(screen.getByRole('button', { name: 'Save options' }));
    expect(textbox(ukuran, 'Value 2 (English)')).toHaveAccessibleDescription(
      'This field is required.',
    );

    await userEvent.type(textbox(ukuran, 'Value 2 (English)'), 'One kilo');
    await userEvent.click(screen.getByRole('button', { name: 'Save options' }));
    expect(await screen.findByRole('alert')).toHaveTextContent("Some of the details aren't valid.");
  });
});
