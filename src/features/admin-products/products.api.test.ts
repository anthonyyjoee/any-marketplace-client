// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { setAccessTokenProvider } from '@/lib/api/browser';

import {
  archiveProduct,
  duplicateProduct,
  fetchProduct,
  fetchProducts,
  setProductOptions,
  setVariantPrice,
  setVariantStock,
  updateVariant,
} from './products.api';
import { buildListItem, buildProduct } from './products.fixtures';

const fetch = vi.fn<(request: Request) => Promise<Response>>();
const product = buildProduct();
const variant = product.variants[0];
const ref = { productId: product.id, variantId: variant?.id ?? '' };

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

  it('sets a variant’s price and its stock on their own endpoints', async () => {
    fetch.mockImplementation(() => Promise.resolve(Response.json({ data: product })));
    const variantPath = `/api/v1/admin/products/${product.id}/variants/${ref.variantId}`;

    await setVariantPrice(ref, { price: 100, compareAtPrice: null });
    expect(new URL(lastRequest().url).pathname).toBe(`${variantPath}/price`);
    expect(await lastRequest().json()).toEqual({ price: 100, compareAtPrice: null });

    await setVariantStock(ref, { stock: 5, expectedStock: 12 });
    expect(lastRequest().method).toBe('PUT');
    expect(new URL(lastRequest().url).pathname).toBe(`${variantPath}/stock`);
    expect(await lastRequest().json()).toEqual({ stock: 5, expectedStock: 12 });
  });

  it('sets the options and edits a variant', async () => {
    fetch.mockImplementation(() => Promise.resolve(Response.json({ data: product })));

    await setProductOptions(product.id, []);
    expect(lastRequest().method).toBe('PUT');
    expect(new URL(lastRequest().url).pathname).toBe(
      `/api/v1/admin/products/${product.id}/options`,
    );
    expect(await lastRequest().json()).toEqual({ options: [] });

    await updateVariant(ref, { isActive: false });
    expect(lastRequest().method).toBe('PATCH');
    expect(new URL(lastRequest().url).pathname).toBe(
      `/api/v1/admin/products/${product.id}/variants/${ref.variantId}`,
    );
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
