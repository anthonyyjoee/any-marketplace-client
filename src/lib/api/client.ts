import createClient from 'openapi-fetch';
import type { Client } from 'openapi-fetch';

import { env } from '@/env';
import type { paths } from '@/types/api';

export type ApiClient = Client<paths>;

/** Returns the signed-in user's Supabase access token, or nothing for guests. */
export type AccessTokenProvider = () =>
  string | null | undefined | Promise<string | null | undefined>;

type ApiClientOptions = {
  getAccessToken?: AccessTokenProvider;
  fetch?: (request: Request) => Promise<Response>;
  credentials?: RequestCredentials;
};

/** A typed client for the API's paths; requests carry `Authorization: Bearer` when signed in. */
export function createApiClient({
  getAccessToken,
  // Looked up per call (not captured), so tests can stub the global.
  fetch = (request) => globalThis.fetch(request),
  credentials,
}: ApiClientOptions = {}): ApiClient {
  const client = createClient<paths>({
    baseUrl: env.NEXT_PUBLIC_API_URL,
    fetch,
    ...(credentials && { credentials }),
  });
  if (getAccessToken) {
    client.use({
      async onRequest({ request }) {
        const token = await getAccessToken();
        if (token) request.headers.set('Authorization', `Bearer ${token}`);
        return request;
      },
    });
  }
  return client;
}
