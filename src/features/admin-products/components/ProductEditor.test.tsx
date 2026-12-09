import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { showLanguage } from '@/test/localized';
import { renderWithProviders } from '@/test/render';

import * as api from '../products.api';
import { buildProduct } from '../products.fixtures';
import { ProductEditor } from './ProductEditor';

vi.mock('../products.api');
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/features/admin-categories', () => ({
  useCategories: () => ({ data: [] }),
  categoryOptions: () => [],
}));

describe('ProductEditor', () => {
  it('shows the product with its form', async () => {
    const product = buildProduct({ name: { id: 'Kopi Gayo', en: 'Gayo Coffee' } });
    vi.mocked(api.fetchProduct).mockResolvedValue(product);
    renderWithProviders(<ProductEditor id={product.id} />);

    expect(screen.getByText('Loading the product…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'Kopi Gayo' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All products' })).toHaveAttribute(
      'href',
      '/admin/products',
    );
    await showLanguage('Name', 'English');
    expect(screen.getByRole('textbox', { name: 'Name (English)' })).toHaveValue('Gayo Coffee');
    for (const section of ['Options', 'Variants, prices and stock']) {
      expect(screen.getByRole('region', { name: section })).toBeInTheDocument();
    }
  });

  it('says why the product could not be loaded', async () => {
    vi.mocked(api.fetchProduct).mockRejectedValue(
      new ApiError(404, { error: { code: 'NOT_FOUND', message: 'Gone' } }),
    );
    renderWithProviders(<ProductEditor id="00000000-0000-4000-8000-000000000000" />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't find what you were looking for.",
    );
  });

  it('adds the section for how a digital product is delivered', async () => {
    const ebook = buildProduct({ type: 'digital', digitalDelivery: 'file' });
    const software = buildProduct({
      type: 'digital',
      digitalDelivery: 'license_key',
      licenseKeys: { available: 20, low: false },
    });
    vi.mocked(api.fetchProduct).mockImplementation((id) =>
      Promise.resolve(id === ebook.id ? ebook : software),
    );

    const { unmount } = renderWithProviders(<ProductEditor id={ebook.id} />);
    expect(await screen.findByRole('region', { name: 'Download files' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'License keys' })).not.toBeInTheDocument();
    unmount();

    renderWithProviders(<ProductEditor id={software.id} />);
    expect(await screen.findByRole('region', { name: 'License keys' })).toBeInTheDocument();
  });
});
