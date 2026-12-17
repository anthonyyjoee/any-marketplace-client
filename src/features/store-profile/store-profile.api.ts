import 'server-only';

import { serverApi } from '@/lib/api/server';

import { FALLBACK_STORE_PROFILE, STORE_TAG } from './store-profile';
import type { StoreProfile } from './store-profile';

/** An hourly refresh heals a page built while the API was unreachable. */
const REFRESH_SECONDS = 3600;

/**
 * The store profile for every store page, cached under the `store` tag so the admin's changes
 * show within seconds. Falls back to brand.ts when the API can't be reached.
 */
export async function getStoreProfile(): Promise<StoreProfile> {
  try {
    const { data } = await serverApi({ tags: [STORE_TAG], revalidate: REFRESH_SECONDS }).GET(
      '/api/v1/store',
    );
    return data?.data ?? FALLBACK_STORE_PROFILE;
  } catch {
    return FALLBACK_STORE_PROFILE;
  }
}
