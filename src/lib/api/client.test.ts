// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createApiClient } from './client';

function stubFetch() {
  const fetch = vi.fn<(request: Request, init?: RequestInit) => Promise<Response>>(() =>
    Promise.resolve(Response.json({ data: { status: 'ok' } })),
  );
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

function sentRequest(fetch: ReturnType<typeof stubFetch>): Request {
  const request = fetch.mock.calls[0]?.[0];
  if (!request) throw new Error('fetch was not called');
  return request;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createApiClient', () => {
  it('calls the API origin with the typed path', async () => {
    const fetch = stubFetch();

    const { data } = await createApiClient().GET('/health');

    expect(sentRequest(fetch).url).toBe('http://localhost:4000/health');
    expect(data).toEqual({ data: { status: 'ok' } });
  });

  it('attaches the access token when signed in', async () => {
    const fetch = stubFetch();

    await createApiClient({ getAccessToken: () => Promise.resolve('token-123') }).GET('/health');

    expect(sentRequest(fetch).headers.get('authorization')).toBe('Bearer token-123');
  });

  it('sends no Authorization header for guests', async () => {
    const fetch = stubFetch();

    await createApiClient({ getAccessToken: () => null }).GET('/health');

    expect(sentRequest(fetch).headers.has('authorization')).toBe(false);
  });

  it('includes cookies when asked to', async () => {
    const fetch = stubFetch();

    await createApiClient({ credentials: 'include' }).GET('/health');

    expect(sentRequest(fetch).credentials).toBe('include');
  });
});
