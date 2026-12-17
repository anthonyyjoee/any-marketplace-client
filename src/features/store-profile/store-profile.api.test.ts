// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FALLBACK_STORE_PROFILE } from './store-profile';
import { getStoreProfile } from './store-profile.api';

vi.mock('server-only', () => ({}));

const GET = vi.fn();
const serverApi = vi.fn<(options: { tags?: string[]; revalidate?: number }) => { GET: typeof GET }>(
  () => ({ GET }),
);
vi.mock('@/lib/api/server', () => ({
  serverApi: (options: { tags?: string[]; revalidate?: number }) => serverApi(options),
}));

const profile = {
  name: 'Toko Kopi',
  email: 'halo@toko.example',
  whatsapp: '+6281111111111',
  address: 'Bandung',
  social: { instagram: 'https://instagram.com/toko', tiktok: null, facebook: null, youtube: null },
};

beforeEach(() => {
  GET.mockReset();
  serverApi.mockClear();
});

describe('getStoreProfile', () => {
  it('fetches the profile, tagged for revalidation and refreshed hourly', async () => {
    GET.mockResolvedValue({ data: { data: profile } });

    await expect(getStoreProfile()).resolves.toEqual(profile);
    expect(serverApi).toHaveBeenCalledWith({ tags: ['store'], revalidate: 3600 });
    expect(GET).toHaveBeenCalledWith('/api/v1/store');
  });

  it('falls back to brand.ts when the API answers with an error or is down', async () => {
    GET.mockResolvedValueOnce({ error: { error: { code: 'INTERNAL' } } });
    GET.mockRejectedValueOnce(new TypeError('fetch failed'));

    await expect(getStoreProfile()).resolves.toEqual(FALLBACK_STORE_PROFILE);
    await expect(getStoreProfile()).resolves.toEqual(FALLBACK_STORE_PROFILE);
  });
});
