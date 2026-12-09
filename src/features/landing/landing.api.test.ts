// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { productListItem } from '../products/products.fixtures';
import { getFeaturedProducts, getLandingContent } from './landing.api';

vi.mock('server-only', () => ({}));

const GET = vi.fn();
const serverApi = vi.fn<(options: { tags?: string[] }) => { GET: typeof GET }>(() => ({ GET }));
vi.mock('@/lib/api/server', () => ({
  serverApi: (options: { tags?: string[] }) => serverApi(options),
}));

const content = {
  hero: { title: 'Kopi', subtitle: '', cta: null, image: null },
  values: [],
  featuredProductIds: [],
  testimonials: [],
  faq: [],
};

beforeEach(() => {
  GET.mockReset();
  serverApi.mockClear();
});

describe('getLandingContent', () => {
  it('fetches the content in the language, tagged for revalidation', async () => {
    GET.mockResolvedValue({ data: { data: content } });

    await expect(getLandingContent('en')).resolves.toEqual(content);
    expect(serverApi).toHaveBeenCalledWith({ tags: ['content:landing'] });
    expect(GET).toHaveBeenCalledWith('/api/v1/content/{key}', {
      params: { path: { key: 'landing' }, query: { locale: 'en' } },
    });
  });

  it('returns null before the content is saved and when the API is down', async () => {
    GET.mockResolvedValueOnce({ error: { error: { code: 'NOT_FOUND' } } });
    await expect(getLandingContent('id')).resolves.toBeNull();

    GET.mockRejectedValueOnce(new TypeError('fetch failed'));
    await expect(getLandingContent('id')).resolves.toBeNull();
  });
});

describe('getFeaturedProducts', () => {
  const a = productListItem({ id: 'a' });
  const b = productListItem({ id: 'b' });

  it('keeps the admin order and drops products not returned', async () => {
    GET.mockResolvedValue({ data: { data: [a, b] } });

    await expect(getFeaturedProducts(['b', 'gone', 'a'], 'id')).resolves.toEqual([b, a]);
    expect(serverApi).toHaveBeenCalledWith({ tags: ['products'] });
    expect(GET).toHaveBeenCalledWith('/api/v1/products', {
      params: { query: { ids: 'b,gone,a', pageSize: 3, locale: 'id' } },
    });
  });

  it('asks nothing when no product is featured, and hides the section on errors', async () => {
    await expect(getFeaturedProducts([], 'id')).resolves.toEqual([]);
    expect(GET).not.toHaveBeenCalled();

    GET.mockRejectedValueOnce(new TypeError('fetch failed'));
    await expect(getFeaturedProducts(['a'], 'id')).resolves.toEqual([]);
  });
});
