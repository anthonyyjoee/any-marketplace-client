import { render, screen, within } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import type { ListingQuery } from '../listing-query';
import type { ProductPage } from '../products.api';
import { productListItem } from '../products.fixtures';
import { ProductListing } from './ProductListing';

type LinkHref = string | { pathname: string; query?: Record<string, string> };

vi.mock('@/i18n/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: LinkHref }) => {
    const path = typeof href === 'string' ? href : href.pathname;
    const search = typeof href === 'string' ? '' : new URLSearchParams(href.query).toString();
    return <a href={`/en${path}${search ? `?${search}` : ''}`} {...props} />;
  },
}));

const categories = [
  { category: { id: 'c1', parentId: null, name: 'Coffee', slug: 'coffee', sort: 0 }, depth: 0 },
  { category: { id: 'c2', parentId: 'c1', name: 'Arabica', slug: 'arabica', sort: 0 }, depth: 1 },
];

function page(overrides: Partial<ProductPage['meta']> = {}, count = 2): ProductPage {
  return {
    items: Array.from({ length: count }, (_, i) =>
      productListItem({ id: `p${i}`, name: `Kopi ${i}`, slug: `kopi-${i}` }),
    ),
    meta: { page: 1, pageSize: 24, total: count, totalPages: 1, ...overrides },
  };
}

function renderListing(result: ProductPage | null, query: Partial<ListingQuery> = {}) {
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <ProductListing
        base="/products"
        query={{ sort: 'createdAt:desc', page: 1, ...query }}
        result={result}
        categories={categories}
      />
    </NextIntlClientProvider>,
  );
}

describe('ProductListing', () => {
  it('shows the products with their count', () => {
    renderListing(page());

    expect(screen.getByRole('status')).toHaveTextContent('2 products');
    expect(screen.getByRole('link', { name: 'Kopi 0' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pages' })).not.toBeInTheDocument();
  });

  it('filters with a GET form to the localized product list, keeping the current choices', () => {
    renderListing(page(), { q: 'gayo', category: 'arabica', sort: 'price:asc' });

    const form = screen.getByRole('search', { name: 'Search and filter products' });
    expect(form).toHaveAttribute('action', '/en/products');
    expect(form).toHaveAttribute('method', 'get');
    expect(within(form).getByRole('searchbox', { name: 'Search' })).toHaveValue('gayo');
    expect(within(form).getByRole('combobox', { name: 'Category' })).toHaveValue('arabica');
    expect(within(form).getByRole('combobox', { name: 'Sort by' })).toHaveValue('price:asc');
  });

  it('links to the other pages with the same filters', () => {
    renderListing(page({ page: 2, total: 60, totalPages: 3 }), { q: 'kopi', page: 2 });

    const nav = screen.getByRole('navigation', { name: 'Pages' });
    expect(within(nav).getByText('Page 2 of 3')).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/en/products?q=kopi',
    );
    expect(within(nav).getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/en/products?q=kopi&page=3',
    );
  });

  it('offers to clear the filters when nothing matches', () => {
    renderListing(page({}, 0), { q: 'nothing' });

    expect(screen.getByText('No products match.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Clear filters' })).toHaveAttribute(
      'href',
      '/en/products',
    );
  });

  it('says so when the products could not be loaded', () => {
    renderListing(null);
    expect(screen.getByRole('alert')).toHaveTextContent('Products couldn’t be loaded.');
  });
});
