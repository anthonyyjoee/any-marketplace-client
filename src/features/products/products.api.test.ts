// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getProduct, listProducts, listProductSlugs } from './products.api';
import { product } from './products.fixtures';

vi.mock('server-only', () => ({}));

const GET = vi.fn();
vi.mock('@/lib/api/server', () => ({ serverApi: () => ({ GET }) }));

beforeEach(() => {
  GET.mockReset();
});

describe('getProduct', () => {
  it('returns the product found by slug', async () => {
    GET.mockResolvedValue({
      data: { data: product() },
      response: new Response(null, { status: 200 }),
    });

    await expect(getProduct('gayo-coffee', 'en')).resolves.toMatchObject({ id: product().id });
    expect(GET).toHaveBeenCalledWith('/api/v1/products/{slug}', {
      params: { path: { slug: 'gayo-coffee' }, query: { locale: 'en' } },
    });
  });

  it('returns null for an unknown slug', async () => {
    GET.mockResolvedValue({
      error: { error: { code: 'NOT_FOUND' } },
      response: new Response(null, { status: 404 }),
    });
    await expect(getProduct('nope', 'id')).resolves.toBeNull();
  });

  it('throws on other failures so a cached page is kept', async () => {
    GET.mockResolvedValue({
      error: { error: { code: 'INTERNAL_ERROR' } },
      response: new Response(null, { status: 500 }),
    });
    await expect(getProduct('kopi', 'id')).rejects.toThrow('INTERNAL_ERROR');
  });
});

describe('listProducts', () => {
  it('asks for a page of 24 with the filters', async () => {
    GET.mockResolvedValue({
      data: { data: [], meta: { page: 2, pageSize: 24, total: 30, totalPages: 2 } },
    });

    await expect(
      listProducts({ locale: 'id', q: 'kopi', categoryId: 'c1', sort: 'price:asc', page: 2 }),
    ).resolves.toEqual({ items: [], meta: { page: 2, pageSize: 24, total: 30, totalPages: 2 } });
    expect(GET).toHaveBeenCalledWith('/api/v1/products', {
      params: {
        query: {
          q: 'kopi',
          categoryId: 'c1',
          sort: 'price:asc',
          page: 2,
          pageSize: 24,
          locale: 'id',
        },
      },
    });
  });

  it('returns null when the API is down', async () => {
    GET.mockRejectedValue(new TypeError('fetch failed'));
    await expect(
      listProducts({ locale: 'id', sort: 'createdAt:desc', page: 1 }),
    ).resolves.toBeNull();
  });
});

describe('listProductSlugs', () => {
  it('reads every page', async () => {
    GET.mockResolvedValueOnce({
      data: {
        data: [{ id: 'p1', slug: 'a' }],
        meta: { page: 1, pageSize: 100, total: 2, totalPages: 2 },
      },
    }).mockResolvedValueOnce({
      data: {
        data: [{ id: 'p2', slug: 'b' }],
        meta: { page: 2, pageSize: 100, total: 2, totalPages: 2 },
      },
    });

    await expect(listProductSlugs('en')).resolves.toEqual([
      { id: 'p1', slug: 'a' },
      { id: 'p2', slug: 'b' },
    ]);
    expect(GET).toHaveBeenLastCalledWith('/api/v1/products', {
      params: { query: { page: 2, pageSize: 100, locale: 'en' } },
    });
  });

  it('is empty when the API is down', async () => {
    GET.mockRejectedValue(new TypeError('fetch failed'));
    await expect(listProductSlugs('id')).resolves.toEqual([]);
  });
});
