// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { setAccessTokenProvider } from '@/lib/api/browser';

import {
  archiveProduct,
  duplicateProduct,
  fetchProduct,
  fetchProducts,
  saveVariants,
  setProductOptions,
} from './products.api';
import { buildListItem, buildProduct } from './products.fixtures';

const fetch = vi.fn<(request: Request) => Promise<Response>>();
const product = buildProduct();
const variantId = product.variants[0]?.id ?? '';

beforeEach(() => {
  vi.stubGlobal('fetch', fetch);
  setAccessTokenProvider(() => 'admin-token');
});

afterEach(() => {
  fetch.mockReset();
  vi.unstubAllGlobals();
  setAccessTokenProvider(undefined);
});

function lastRequest(): Request {
  const request = fetch.mock.calls.at(-1)?.[0];
  if (!request) throw new Error('No request was sent');
  return request;
}

describe('products.api', () => {
  it('asks for one page of the list with its filters', async () => {
    const page = {
      data: [buildListItem()],
      meta: { page: 2, pageSize: 20, total: 21, totalPages: 2 },
    };
    fetch.mockResolvedValue(Response.json(page));

    await expect(
      fetchProducts({ page: 2, pageSize: 20, q: 'kopi', status: 'draft', sort: 'name:asc' }),
    ).resolves.toEqual(page);
    const url = new URL(lastRequest().url);
    expect(url.pathname).toBe('/api/v1/admin/products');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      page: '2',
      pageSize: '20',
      q: 'kopi',
      status: 'draft',
      sort: 'name:asc',
    });
  });

  it('gets one product', async () => {
    fetch.mockResolvedValue(Response.json({ data: product }));

    await expect(fetchProduct(product.id)).resolves.toEqual(product);
    expect(new URL(lastRequest().url).pathname).toBe(`/api/v1/admin/products/${product.id}`);
  });

  it('sets the options and saves the variants in one request', async () => {
    fetch.mockImplementation(() => Promise.resolve(Response.json({ data: product })));
    const productPath = `/api/v1/admin/products/${product.id}`;

    await setProductOptions(product.id, []);
    expect(lastRequest().method).toBe('PUT');
    expect(new URL(lastRequest().url).pathname).toBe(`${productPath}/options`);
    expect(await lastRequest().json()).toEqual({ options: [] });

    const variants = [
      { id: variantId, price: 100, compareAtPrice: null, stock: 5, expectedStock: 12 },
    ];
    await expect(saveVariants(product.id, variants)).resolves.toEqual(product);
    expect(lastRequest().method).toBe('PUT');
    expect(new URL(lastRequest().url).pathname).toBe(`${productPath}/variants`);
    expect(await lastRequest().json()).toEqual({ variants });
  });

  it('archives and duplicates a product', async () => {
    const copy = buildProduct({ status: 'draft' });
    fetch.mockResolvedValueOnce(Response.json({ data: { ...product, status: 'archived' } }));
    fetch.mockResolvedValueOnce(Response.json({ data: copy }, { status: 201 }));

    await expect(archiveProduct(product.id)).resolves.toMatchObject({ status: 'archived' });
    expect(lastRequest().method).toBe('POST');
    expect(new URL(lastRequest().url).pathname).toBe(
      `/api/v1/admin/products/${product.id}/archive`,
    );

    await expect(duplicateProduct(product.id)).resolves.toEqual(copy);
    expect(lastRequest().method).toBe('POST');
    expect(new URL(lastRequest().url).pathname).toBe(
      `/api/v1/admin/products/${product.id}/duplicate`,
    );
  });
});
