import { AuthApiError } from '@supabase/supabase-js';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as mfa from '../mfa';
import { TwoFactorChallenge } from './TwoFactorChallenge';

vi.mock('../mfa', async (importOriginal) => ({
  ...(await importOriginal<typeof mfa>()),
  listAuthenticators: vi.fn(),
  verifyCode: vi.fn(),
}));

const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

beforeEach(() => {
  router.replace.mockReset();
  router.refresh.mockReset();
  vi.mocked(mfa.listAuthenticators).mockResolvedValue([
    { id: 'factor-1', addedAt: '2026-12-10T03:00:00.000Z' },
  ]);
});

describe('TwoFactorChallenge', () => {
  it('opens the admin once the code is right', async () => {
    vi.mocked(mfa.verifyCode).mockResolvedValue();
    const user = userEvent.setup();
    renderWithProviders(<TwoFactorChallenge />);

    await user.type(screen.getByRole('textbox', { name: 'Code' }), '123456');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(mfa.verifyCode).toHaveBeenCalledWith('factor-1', '123456');
    expect(router.replace).toHaveBeenCalledWith('/admin');
    expect(router.refresh).toHaveBeenCalled();
  });

  it('asks again, with an empty field, when the code is wrong', async () => {
    vi.mocked(mfa.verifyCode).mockRejectedValue(
      new AuthApiError('bad', 422, 'mfa_verification_failed'),
    );
    const user = userEvent.setup();
    renderWithProviders(<TwoFactorChallenge />);

    await user.type(screen.getByRole('textbox', { name: 'Code' }), '000000');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('That code isn’t right');
    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveValue('');
    expect(router.replace).not.toHaveBeenCalled();
  });
});
