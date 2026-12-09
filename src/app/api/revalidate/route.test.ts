// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from './route';

const revalidateTag = vi.hoisted(() => vi.fn());
vi.mock('next/cache', () => ({ revalidateTag }));
vi.mock('server-only', () => ({}));

const SECRET = 'test-revalidate-secret';

function call(body: unknown, authorization: string | null = `Bearer ${SECRET}`) {
  return POST(
    new Request('http://localhost:3000/api/revalidate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authorization && { Authorization: authorization }),
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  vi.stubEnv('REVALIDATE_SECRET', SECRET);
  revalidateTag.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('POST /api/revalidate', () => {
  it('expires every tag it is given, once each', async () => {
    const response = await call({ tags: ['products', 'product:7d1e4c55', 'products'] });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      data: { revalidated: ['products', 'product:7d1e4c55'] },
    });
    expect(revalidateTag.mock.calls).toEqual([
      ['products', { expire: 0 }],
      ['product:7d1e4c55', { expire: 0 }],
    ]);
  });

  it('refuses a missing or wrong secret', async () => {
    expect((await call({ tags: ['products'] }, null)).status).toBe(401);
    expect((await call({ tags: ['products'] }, 'Bearer nope')).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('rejects bodies without valid tags', async () => {
    expect((await call('not json')).status).toBe(400);
    expect((await call({ tags: [] })).status).toBe(400);
    expect((await call({ tags: ['Products!'] })).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('is unavailable until a secret is set', async () => {
    vi.stubEnv('REVALIDATE_SECRET', '');

    const response = await call({ tags: ['products'] });
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ error: { code: 'NOT_CONFIGURED' } });
  });
});
