import { createApiClient } from './client';
import type { AccessTokenProvider } from './client';

let accessTokenProvider: AccessTokenProvider | undefined;

/** Called once by the auth provider so browser requests carry the current access token. */
export function setAccessTokenProvider(provider: AccessTokenProvider | undefined): void {
  accessTokenProvider = provider;
}

/**
 * The API client for Client Components (through TanStack Query hooks). Sends cookies, so the
 * guest cart's `cart_token` reaches the API.
 */
export const browserApi = createApiClient({
  credentials: 'include',
  getAccessToken: () => accessTokenProvider?.(),
});
