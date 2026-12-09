import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';

import en from '../../../../messages/en.json';
import { product } from '../products.fixtures';
import type { Product } from '../products.types';
import { ProductDetail } from './ProductDetail';

function renderDetail(overrides: Partial<Product> = {}) {
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <ProductDetail product={product(overrides)} />
    </NextIntlClientProvider>,
  );
}

describe('ProductDetail', () => {
  it('shows the name, the price range and the description', () => {
    renderDetail();

    expect(screen.getByRole('heading', { level: 1, name: 'Kopi Gayo' })).toBeInTheDocument();
    expect(screen.getByText('From Rp 85.000')).toBeInTheDocument();
    expect(screen.getByText(/Catatan cokelat dan rempah/)).toBeInTheDocument();
    expect(screen.queryByText('Sold out')).not.toBeInTheDocument();
  });

  it('marks a sold out product and explains digital delivery', () => {
    renderDetail({ soldOut: true, type: 'digital', digitalDelivery: 'file' });

    expect(screen.getByText('Sold out')).toBeInTheDocument();
    expect(screen.getByText(/the download link is emailed after payment/)).toBeInTheDocument();
  });

  it('switches the large photo from the thumbnails', async () => {
    renderDetail();

    expect(screen.getByRole('img', { name: 'Kopi Gayo depan' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show photo 2 of 2' }));
    expect(screen.getByRole('img', { name: 'Kopi Gayo belakang' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show photo 2 of 2' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
