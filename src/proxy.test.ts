// @vitest-environment node
import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import proxy from './proxy';

const mocks = vi.hoisted(() => ({
  intl: vi.fn<(request: unknown) => unknown>(),
  refreshSession: vi.fn((_request: unknown, response: unknown) => Promise.resolve(response)),
}));

vi.mock('next-intl/middleware', () => ({ default: () => mocks.intl }));
vi.mock('@/lib/supabase/session', () => ({ refreshSession: mocks.refreshSession }));

beforeEach(() => {
  mocks.intl.mockReset().mockReturnValue(NextResponse.redirect('http://localhost:3000/id'));
  mocks.refreshSession.mockClear();
});

describe('proxy', () => {
  it('runs next-intl for store pages, then refreshes the session on its response', async () => {
    const response = await proxy(new NextRequest('http://localhost:3000/'));

    expect(mocks.intl).toHaveBeenCalledOnce();
    expect(response.headers.get('location')).toBe('http://localhost:3000/id');
    expect(mocks.refreshSession).toHaveBeenCalledOnce();
  });

  it.each(['/admin', '/admin/login', '/auth/callback'])(
    'leaves %s unlocalized but still refreshes the session',
    async (path) => {
      const response = await proxy(new NextRequest(`http://localhost:3000${path}`));

      expect(mocks.intl).not.toHaveBeenCalled();
      expect(response.headers.get('location')).toBeNull();
      expect(mocks.refreshSession).toHaveBeenCalledOnce();
    },
  );

  it('localizes paths that only start like an unlocalized area', async () => {
    await proxy(new NextRequest('http://localhost:3000/administrasi'));

    expect(mocks.intl).toHaveBeenCalledOnce();
  });
});
