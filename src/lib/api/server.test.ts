// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

import { serverApi } from './server';

vi.mock('server-only', () => ({}));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('serverApi', () => {
  it('tags the request so the API can revalidate it', async () => {
    const fetch = vi.fn<(request: Request, init?: RequestInit) => Promise<Response>>(() =>
      Promise.resolve(Response.json({ data: { status: 'ok' } })),
    );
    vi.stubGlobal('fetch', fetch);

    await serverApi({ tags: ['products'], revalidate: false, accessToken: 'token-123' }).GET(
      '/health',
    );

    const [request, init] = fetch.mock.calls[0] ?? [];
    expect(init?.next).toEqual({ tags: ['products'], revalidate: false });
    expect(request?.headers.get('authorization')).toBe('Bearer token-123');
  });
});
