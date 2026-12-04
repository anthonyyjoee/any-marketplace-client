import 'server-only';

import { createApiClient } from './client';
import type { ApiClient } from './client';

export type ServerApiOptions = {
  /** Cache tags (`product:<id>`, `products`, `content:<key>`) the API revalidates on change. */
  tags?: string[];
  /** Seconds before Next refetches; `false` caches until a tag is revalidated. */
  revalidate?: number | false;
  /** The signed-in user's access token, for account pages rendered on the server. */
  accessToken?: string;
};

/** The API client for Server Components and route handlers. */
export function serverApi({
  tags = [],
  revalidate,
  accessToken,
}: ServerApiOptions = {}): ApiClient {
  return createApiClient({
    getAccessToken: () => accessToken,
    fetch: (request) =>
      globalThis.fetch(request, {
        next: { tags, ...(revalidate !== undefined && { revalidate }) },
      }),
  });
}
