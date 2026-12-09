import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { productListItem } from '../products.fixtures';
import type { ProductListItem } from '../products.types';
import { ProductCard } from './ProductCard';

vi.mock('@/i18n/navigation', () => ({
  Link: ({
    href,
    ...props
  }: Omit<ComponentProps<'a'>, 'href'> & { href: { params: { slug: string } } }) => (
    <a href={`/en/products/${href.params.slug}`} {...props} />
  ),
}));

function renderCard(overrides: Partial<ProductListItem> = {}) {
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <ProductCard product={productListItem(overrides)} />
    </NextIntlClientProvider>,
  );
}

describe('ProductCard', () => {
  it('links the name to the product page and shows the price', () => {
    renderCard();

    expect(screen.getByRole('link', { name: 'Kopi Gayo' })).toHaveAttribute(
      'href',
      '/en/products/kopi-gayo',
    );
    expect(screen.getByRole('img', { name: 'Kopi Gayo' })).toBeInTheDocument();
    expect(screen.getByText('Rp 85.000')).toBeInTheDocument();
  });

  it('shows "From" when the variants cost different amounts', () => {
    renderCard({ price: 85000, priceMax: 150000 });
    expect(screen.getByText('From Rp 85.000')).toBeInTheDocument();
  });

  it('marks a discount and strikes through the old price', () => {
    renderCard({ compareAtPrice: 100000 });

    expect(screen.getByText('Sale')).toBeInTheDocument();
    expect(screen.getByText('Rp 100.000').closest('s')).toBeInTheDocument();
  });

  it('keeps a sold-out product listed with a badge', () => {
    renderCard({ soldOut: true, compareAtPrice: 100000 });

    expect(screen.getByText('Sold out')).toBeInTheDocument();
    expect(screen.queryByText('Sale')).not.toBeInTheDocument();
  });
});
