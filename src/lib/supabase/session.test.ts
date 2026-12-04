// @vitest-environment node
import { NextRequest, NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { refreshSession } from './session';

type CookieMethods = {
  getAll: () => { name: string; value: string }[];
  setAll: (
    cookies: { name: string; value: string; options: object }[],
    headers: Record<string, string>,
  ) => void;
};

const supabase = vi.hoisted(() => ({
  getClaims: vi.fn<() => Promise<void>>(),
  cookies: undefined as CookieMethods | undefined,
}));

vi.mock('@supabase/ssr', () => ({
  createServerClient: (_url: string, _key: string, options: { cookies: CookieMethods }) => {
    supabase.cookies = options.cookies;
    return { auth: { getClaims: supabase.getClaims } };
  },
}));

beforeEach(() => {
  supabase.getClaims.mockReset().mockResolvedValue(undefined);
});

describe('refreshSession', () => {
  it('checks the session on every request', async () => {
    const request = new NextRequest('http://localhost:3000/id');

    await refreshSession(request, NextResponse.next());

    expect(supabase.getClaims).toHaveBeenCalledOnce();
  });

  it('writes refreshed cookies to the request and the response, with no-cache headers', async () => {
    const request = new NextRequest('http://localhost:3000/id');
    supabase.getClaims.mockImplementation(() => {
      supabase.cookies?.setAll([{ name: 'sb-auth-token', value: 'new', options: { path: '/' } }], {
        'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
      });
      return Promise.resolve();
    });

    const response = await refreshSession(request, NextResponse.next());

    expect(request.cookies.get('sb-auth-token')?.value).toBe('new');
    expect(response.cookies.get('sb-auth-token')?.value).toBe('new');
    expect(response.headers.get('cache-control')).toContain('no-store');
  });

  it('reads the session from the request cookies', async () => {
    const request = new NextRequest('http://localhost:3000/id', {
      headers: { cookie: 'sb-auth-token=old' },
    });

    await refreshSession(request, NextResponse.next());

    expect(supabase.cookies?.getAll()).toEqual([{ name: 'sb-auth-token', value: 'old' }]);
  });
});
