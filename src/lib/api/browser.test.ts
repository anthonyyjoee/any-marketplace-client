// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

import { browserApi, setAccessTokenProvider } from './browser';

afterEach(() => {
  setAccessTokenProvider(undefined);
  vi.unstubAllGlobals();
});

describe('browserApi', () => {
  it('uses the token from the registered provider and sends cookies', async () => {
    const fetch = vi.fn<(request: Request, init?: RequestInit) => Promise<Response>>(() =>
      Promise.resolve(Response.json({ data: { status: 'ok' } })),
    );
    vi.stubGlobal('fetch', fetch);
    setAccessTokenProvider(() => 'token-123');

    await browserApi.GET('/health');

    const request = fetch.mock.calls[0]?.[0];
    expect(request?.headers.get('authorization')).toBe('Bearer token-123');
    expect(request?.credentials).toBe('include');
  });
});
