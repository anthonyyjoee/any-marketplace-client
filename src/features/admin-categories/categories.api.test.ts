// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { setAccessTokenProvider } from '@/lib/api/browser';

import {
  createCategory,
  deleteCategory,
  fetchCategories,
  reorderCategories,
  updateCategory,
} from './categories.api';
import { buildCategory } from './categories.fixtures';

const fetch = vi.fn<(request: Request) => Promise<Response>>();
const category = buildCategory();
const input = { name: category.name, slug: category.slug, parentId: null };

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

describe('categories.api', () => {
  it('lists categories as the signed-in admin', async () => {
    fetch.mockResolvedValue(Response.json({ data: [category] }));

    await expect(fetchCategories()).resolves.toEqual([category]);
    const request = lastRequest();
    expect(new URL(request.url).pathname).toBe('/api/v1/admin/categories');
    expect(request.headers.get('authorization')).toBe('Bearer admin-token');
  });

  it('creates and edits a category', async () => {
    fetch.mockImplementation(() => Promise.resolve(Response.json({ data: category })));

    await expect(createCategory(input)).resolves.toEqual(category);
    expect(lastRequest().method).toBe('POST');
    expect(await lastRequest().json()).toEqual(input);

    await updateCategory(category.id, input);
    expect(lastRequest().method).toBe('PATCH');
    expect(new URL(lastRequest().url).pathname).toBe(`/api/v1/admin/categories/${category.id}`);
  });

  it('saves a new order', async () => {
    fetch.mockResolvedValue(Response.json({ data: [category] }));

    await reorderCategories(null, [category.id]);
    expect(lastRequest().method).toBe('PUT');
    expect(new URL(lastRequest().url).pathname).toBe('/api/v1/admin/categories/order');
    expect(await lastRequest().json()).toEqual({ parentId: null, ids: [category.id] });
  });

  it('throws the API error when a delete is refused', async () => {
    fetch.mockResolvedValue(
      Response.json(
        { error: { code: 'CATEGORY_IN_USE', message: 'Move its products first' } },
        { status: 409 },
      ),
    );

    const failure = deleteCategory(category.id);
    await expect(failure).rejects.toBeInstanceOf(ApiError);
    await expect(failure).rejects.toMatchObject({ code: 'CATEGORY_IN_USE', status: 409 });
    expect(lastRequest().method).toBe('DELETE');
  });

  it('resolves once a delete succeeds', async () => {
    fetch.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(deleteCategory(category.id)).resolves.toBeUndefined();
  });
});
