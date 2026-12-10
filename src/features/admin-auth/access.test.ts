// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getAdminAccess } from './access';

const getServerAccessToken = vi.hoisted(() => vi.fn<() => Promise<string | undefined>>());
const needsSecondFactor = vi.hoisted(() => vi.fn<(token: string) => Promise<boolean>>());

vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase/server', () => ({ getServerAccessToken, needsSecondFactor }));

const profile = {
  id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
  email: 'admin@demo.test',
  name: 'Admin',
  phone: null,
  role: 'admin',
  locale: 'id',
  createdAt: '2026-12-04T00:00:00.000Z',
};

function stubMe(response: Response) {
  const fetch = vi.fn<(request: Request) => Promise<Response>>(() => Promise.resolve(response));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

beforeEach(() => {
  getServerAccessToken.mockResolvedValue('token-123');
  needsSecondFactor.mockResolvedValue(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getAdminAccess', () => {
  it('treats visitors without a session as guests, without calling the API', async () => {
    getServerAccessToken.mockResolvedValue(undefined);
    const fetch = stubMe(Response.json({}));

    await expect(getAdminAccess()).resolves.toEqual({ status: 'guest' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('lets admins in, asking the API with their token', async () => {
    const fetch = stubMe(Response.json({ data: profile }));

    await expect(getAdminAccess()).resolves.toEqual({ status: 'admin', profile });
    const [request] = fetch.mock.calls[0] ?? [];
    expect(request?.url).toMatch(/\/api\/v1\/me$/);
    expect(request?.headers.get('authorization')).toBe('Bearer token-123');
  });

  it('asks admins with an authenticator app for its code first', async () => {
    needsSecondFactor.mockResolvedValue(true);
    stubMe(Response.json({ data: profile }));
    await expect(getAdminAccess()).resolves.toEqual({ status: 'mfa' });
    expect(needsSecondFactor).toHaveBeenCalledWith('token-123');
  });

  it('turns signed-in customers away', async () => {
    stubMe(Response.json({ data: { ...profile, role: 'customer' } }));
    await expect(getAdminAccess()).resolves.toEqual({ status: 'forbidden' });
  });

  it('treats a token the API rejects as a guest', async () => {
    stubMe(Response.json({ error: { code: 'UNAUTHORIZED', message: 'x' } }, { status: 401 }));
    await expect(getAdminAccess()).resolves.toEqual({ status: 'guest' });
  });

  it('lets other API failures reach the error page', async () => {
    stubMe(Response.json({ error: { code: 'INTERNAL_ERROR', message: 'x' } }, { status: 500 }));
    await expect(getAdminAccess()).rejects.toMatchObject({ status: 500 });
  });
});
