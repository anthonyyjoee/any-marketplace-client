// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requireSignedIn } from './server';

const getServerAccessToken = vi.hoisted(() => vi.fn<() => Promise<string | undefined>>());
const redirect = vi.hoisted(() => vi.fn());

vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase/server', () => ({ getServerAccessToken }));
vi.mock('@/i18n/navigation', () => ({
  redirect,
  getPathname: ({
    href,
    locale,
  }: {
    href: { pathname: string; params: { number: string } };
    locale: string;
  }) => `/${locale}${href.pathname.replace('[number]', href.params.number)}`,
}));

beforeEach(() => {
  getServerAccessToken.mockReset();
  redirect.mockReset();
});

const href = { pathname: '/account/orders/[number]', params: { number: 'INV-1' } } as const;

describe('requireSignedIn', () => {
  it('lets a signed-in customer through', async () => {
    getServerAccessToken.mockResolvedValue('token');

    await requireSignedIn(href, 'en');

    expect(redirect).not.toHaveBeenCalled();
  });

  it('sends a guest to sign in and back to the page afterwards', async () => {
    getServerAccessToken.mockResolvedValue(undefined);

    await requireSignedIn(href, 'en');

    expect(redirect).toHaveBeenCalledWith({
      href: { pathname: '/login', query: { next: '/en/account/orders/INV-1' } },
      locale: 'en',
    });
  });
});
