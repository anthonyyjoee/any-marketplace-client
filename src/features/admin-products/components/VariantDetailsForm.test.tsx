import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as api from '../products.api';
import { buildProduct, buildVariant } from '../products.fixtures';
import { VariantDetailsForm } from './VariantDetailsForm';

vi.mock('../products.api');

describe('VariantDetailsForm', () => {
  it('saves a new SKU, weight and switch', async () => {
    const variant = buildVariant({ sku: 'KOPI-250', weightG: 250 });
    const product = buildProduct({ variants: [variant] });
    vi.mocked(api.updateVariant).mockResolvedValue({
      ...product,
      variants: [{ ...variant, sku: 'GAYO-250', weightG: 260, isActive: false }],
    });
    renderWithProviders(<VariantDetailsForm product={product} variant={variant} />);

    await userEvent.clear(screen.getByLabelText('SKU'));
    await userEvent.type(screen.getByLabelText('SKU'), 'gayo-250');
    await userEvent.clear(screen.getByLabelText('Weight (grams)'));
    await userEvent.type(screen.getByLabelText('Weight (grams)'), '260');
    await userEvent.click(screen.getByRole('checkbox', { name: 'On sale' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Saved.');
    expect(api.updateVariant).toHaveBeenCalledWith(
      { productId: product.id, variantId: variant.id },
      {
        sku: 'GAYO-250',
        isActive: false,
        weightG: 260,
        lengthCm: null,
        widthCm: null,
        heightCm: null,
      },
    );
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('has no weight or size for a digital variant', () => {
    const variant = buildVariant({ weightG: null });
    renderWithProviders(
      <VariantDetailsForm
        product={buildProduct({ type: 'digital', digitalDelivery: 'file', variants: [variant] })}
        variant={variant}
      />,
    );

    expect(screen.queryByLabelText('Weight (grams)')).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'On sale' })).toHaveAccessibleDescription(
      "Variants that aren't on sale stay listed but can't be bought.",
    );
  });

  it('needs a weight above 0', async () => {
    const variant = buildVariant();
    renderWithProviders(
      <VariantDetailsForm product={buildProduct({ variants: [variant] })} variant={variant} />,
    );

    await userEvent.clear(screen.getByLabelText('Weight (grams)'));
    await userEvent.type(screen.getByLabelText('Weight (grams)'), '0');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByLabelText('Weight (grams)')).toHaveAccessibleDescription(
      'Must be more than 0.',
    );
    expect(api.updateVariant).not.toHaveBeenCalled();
  });

  it('shows a failure on the variant’s form', async () => {
    vi.mocked(api.updateVariant).mockRejectedValue(new TypeError('Failed to fetch'));
    const variant = buildVariant();
    renderWithProviders(
      <VariantDetailsForm product={buildProduct({ variants: [variant] })} variant={variant} />,
    );

    await userEvent.click(screen.getByRole('checkbox', { name: 'On sale' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server.");
  });
});
