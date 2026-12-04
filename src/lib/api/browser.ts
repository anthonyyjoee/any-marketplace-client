import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import { createApiClient } from './client';
import type { AccessTokenProvider } from './client';

/** The signed-in user's access token from the Supabase session in this browser. */
const supabaseAccessToken: AccessTokenProvider = async () => {
  const { data } = await getSupabaseBrowserClient().auth.getSession();
  return data.session?.access_token;
};

let accessTokenProvider: AccessTokenProvider = supabaseAccessToken;

/** Replaces where the token comes from (tests); `undefined` restores the Supabase session. */
export function setAccessTokenProvider(provider: AccessTokenProvider | undefined): void {
  accessTokenProvider = provider ?? supabaseAccessToken;
}

/**
 * The API client for Client Components (through TanStack Query hooks). Sends cookies, so the
 * guest cart's `cart_token` reaches the API.
 */
export const browserApi = createApiClient({
  credentials: 'include',
  getAccessToken: () => accessTokenProvider(),
});
