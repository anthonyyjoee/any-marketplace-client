import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { product } from '../products.fixtures';
import type { Product } from '../products.types';
import { ProductDetail } from './ProductDetail';
import { ProductPurchase } from './ProductPurchase';

function renderPurchase(overrides: Partial<Product> = {}) {
  renderWithProviders(<ProductPurchase product={product(overrides)} />);
}

describe('ProductPurchase', () => {
  it('starts on the first variant in stock and shows its price', () => {
    renderPurchase();

    expect(screen.getByRole('radio', { name: '250 g' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Whole beans' })).toBeChecked();
    expect(screen.getByText('Rp 85.000')).toBeInTheDocument();
    expect(screen.getByText('In stock')).toBeInTheDocument();
  });

  it('shows a sold out variant as sold out', async () => {
    renderPurchase();

    const grind = screen.getByRole('group', { name: 'Grind' });
    const ground = within(grind).getByRole('radio', { name: 'Ground (Sold out)' });
    await userEvent.click(ground);

    expect(ground).toBeChecked();
    expect(screen.getByText('Sold out', { selector: 'span' })).toBeInTheDocument();
  });

  it('updates the price and keeps a valid combination when another value is picked', async () => {
    renderPurchase();

    await userEvent.click(screen.getByRole('radio', { name: 'Ground (Sold out)' }));
    await userEvent.click(screen.getByRole('radio', { name: /^1 kg/ }));

    // 1 kg only comes as whole beans, so the grind moves there.
    expect(screen.getByRole('radio', { name: 'Whole beans' })).toBeChecked();
    expect(
      screen.getByRole('radio', { name: 'Ground (Not available with the other choices)' }),
    ).not.toBeChecked();
    expect(screen.getByText('Rp 300.000')).toBeInTheDocument();
    expect(screen.getByText('Rp 320.000')).toBeInTheDocument();
  });

  it('shows how much a value changes the price', async () => {
    renderPurchase();

    expect(screen.getByRole('radio', { name: /^1 kg \(Rp\s215\.000 more\)$/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: /^1 kg/ }));

    expect(
      screen.getByRole('radio', { name: /^250 g \(Rp\s215\.000 less\)$/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('−Rp 215.000')).toBeInTheDocument();
  });

  it('shows the price alone for a product without options', () => {
    renderPurchase({
      options: [],
      variants: [{ id: 'v', optionValues: {}, price: 49000, compareAtPrice: null, soldOut: false }],
      price: 49000,
      priceMax: 49000,
    });

    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    expect(screen.getByText('Rp 49.000')).toBeInTheDocument();
    expect(screen.getByText('In stock')).toBeInTheDocument();
  });
});

describe('ProductPurchase add to cart', () => {
  it('can’t add a sold out variant', async () => {
    renderPurchase();

    await userEvent.click(screen.getByRole('radio', { name: 'Ground (Sold out)' }));
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled();
  });

  it('shows the image linked to a value when it is picked', async () => {
    const page = product({
      images: [
        { url: 'https://images.example.com/uploads/a', alt: 'Front', option: null },
        {
          url: 'https://images.example.com/uploads/b',
          alt: 'One kilo bag',
          option: { key: 'size', value: '1kg' },
        },
      ],
    });
    renderWithProviders(
      <ProductDetail product={page}>
        <ProductPurchase product={page} />
      </ProductDetail>,
    );

    expect(screen.getByRole('img', { name: 'Front' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: /^1 kg/ }));

    expect(screen.getByRole('img', { name: 'One kilo bag' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show photo 2 of 2' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // Values without an image leave the gallery where it is.
    await userEvent.click(screen.getByRole('radio', { name: /^250 g/ }));
    expect(screen.getByRole('img', { name: 'One kilo bag' })).toBeInTheDocument();
  });
});
