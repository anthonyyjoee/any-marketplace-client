import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from './route';

const exchangeCodeForSession = vi.hoisted(() => vi.fn());

vi.mock('@/lib/supabase/server', () => ({
  getSupabaseServerClient: () => Promise.resolve({ auth: { exchangeCodeForSession } }),
}));

function callback(query: string) {
  return GET(new NextRequest(`http://localhost:3000/auth/callback${query}`));
}

beforeEach(() => {
  exchangeCodeForSession.mockReset();
});

describe('GET /auth/callback', () => {
  it('exchanges the code and continues to next', async () => {
    exchangeCodeForSession.mockResolvedValue({ error: null });
    const response = await callback('?code=abc&next=%2Fen%2Freset-password');

    expect(exchangeCodeForSession).toHaveBeenCalledWith('abc');
    expect(response.headers.get('location')).toBe('http://localhost:3000/en/reset-password');
  });

  it('never redirects off-site', async () => {
    exchangeCodeForSession.mockResolvedValue({ error: null });
    const response = await callback('?code=abc&next=%2F%2Fevil.example');
    expect(response.headers.get('location')).toBe('http://localhost:3000/id');
  });

  it('sends a failed or missing code to the login page in the right language', async () => {
    exchangeCodeForSession.mockResolvedValue({ error: new Error('expired') });
    const failed = await callback('?code=old&next=%2Fen%2Fcart');
    expect(failed.headers.get('location')).toBe('http://localhost:3000/en/login?error=link');

    const missing = await callback('');
    expect(missing.headers.get('location')).toBe('http://localhost:3000/id/masuk?error=link');
  });
});
