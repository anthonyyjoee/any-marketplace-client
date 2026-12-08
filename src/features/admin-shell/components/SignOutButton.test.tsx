import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { SignOutButton } from './SignOutButton';

const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
const signOut = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/lib/supabase/browser', () => ({
  getSupabaseBrowserClient: () => ({ auth: { signOut } }),
}));

describe('SignOutButton', () => {
  it('signs out and goes to the admin sign-in, and cannot be pressed twice', async () => {
    let finish: (value: { error: null }) => void = () => undefined;
    signOut.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <SignOutButton />
      </NextIntlClientProvider>,
    );
    const button = screen.getByRole('button', { name: 'Sign out' });

    await userEvent.click(button);
    expect(button).toBeDisabled();
    finish({ error: null });

    await vi.waitFor(() => expect(router.replace).toHaveBeenCalledWith('/admin/login'));
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
