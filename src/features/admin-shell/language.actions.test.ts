// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { setAdminLocale } from './language.actions';

const cookieStore = vi.hoisted(() => ({ set: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: () => Promise.resolve(cookieStore) }));

const choose = (locale: string) => {
  const data = new FormData();
  data.set('locale', locale);
  return setAdminLocale(data);
};

beforeEach(() => {
  cookieStore.set.mockReset();
});

describe('setAdminLocale', () => {
  it('keeps the chosen language in a cookie for the admin area', async () => {
    await choose('en');

    expect(cookieStore.set).toHaveBeenCalledWith('admin_locale', 'en', {
      path: '/admin',
      maxAge: 31_536_000,
      sameSite: 'lax',
      httpOnly: true,
    });
  });

  it('ignores a language the store doesn’t have', async () => {
    await choose('fr');

    expect(cookieStore.set).not.toHaveBeenCalled();
  });
});
