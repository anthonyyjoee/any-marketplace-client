import { describe, expect, it, vi } from 'vitest';

import { signOutToLogin } from './session';

const signOut = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/browser', () => ({
  getSupabaseBrowserClient: () => ({ auth: { signOut } }),
}));

describe('signOutToLogin', () => {
  it('ends the session, then goes to the admin sign-in and drops the signed-in pages', async () => {
    const calls: string[] = [];
    signOut.mockImplementation(() => {
      calls.push('signOut');
      return Promise.resolve({ error: null });
    });
    const router = {
      replace: vi.fn((href: string) => calls.push(`replace ${href}`)),
      refresh: vi.fn(() => calls.push('refresh')),
    };

    await signOutToLogin(router);

    expect(calls).toEqual(['signOut', 'replace /admin/login', 'refresh']);
  });
});
