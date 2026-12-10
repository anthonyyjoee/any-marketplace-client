import { AuthApiError } from '@supabase/supabase-js';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as mfa from '../mfa';
import { TwoFactorSettings } from './TwoFactorSettings';

vi.mock('../mfa', async (importOriginal) => ({
  ...(await importOriginal<typeof mfa>()),
  listAuthenticators: vi.fn(),
  startEnrolment: vi.fn(),
  verifyCode: vi.fn(),
  removeAuthenticator: vi.fn(),
}));

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, replace: vi.fn() }) }));

beforeEach(() => {
  refresh.mockReset();
  vi.mocked(mfa.listAuthenticators).mockResolvedValue([]);
});

describe('TwoFactorSettings', () => {
  it('adds an authenticator app once its code is right', async () => {
    vi.mocked(mfa.startEnrolment).mockResolvedValue({
      factorId: 'factor-1',
      qrCode: 'data:image/svg+xml;utf-8,<svg/>',
      secret: 'JBSWY3DPEHPK3PXP',
    });
    vi.mocked(mfa.verifyCode)
      .mockRejectedValueOnce(new AuthApiError('bad', 422, 'mfa_verification_failed'))
      .mockResolvedValueOnce();
    const user = userEvent.setup();
    renderWithProviders(<TwoFactorSettings />);

    await user.click(await screen.findByRole('button', { name: 'Set up two-step sign-in' }));
    expect(screen.getByRole('img', { name: /QR code/ })).toHaveAttribute(
      'src',
      'data:image/svg+xml;utf-8,<svg/>',
    );
    expect(screen.getByText('JBSWY3DPEHPK3PXP')).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: 'Code' }), '12345');
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(screen.getByText('Enter the six digits from your authenticator app.')).toBeVisible();
    expect(mfa.verifyCode).not.toHaveBeenCalled();

    await user.type(screen.getByRole('textbox', { name: 'Code' }), '6');
    await user.click(screen.getByRole('button', { name: 'Turn on' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That code isn’t right');

    vi.mocked(mfa.listAuthenticators).mockResolvedValue([
      { id: 'factor-1', addedAt: '2026-12-10T03:00:00.000Z' },
    ]);
    await user.type(screen.getByRole('textbox', { name: 'Code' }), '654 321');
    await user.click(screen.getByRole('button', { name: 'Turn on' }));

    expect(mfa.verifyCode).toHaveBeenLastCalledWith('factor-1', '654321');
    expect(await screen.findByRole('status')).toHaveTextContent('On since');
    expect(refresh).toHaveBeenCalled();
  });

  it('turns it off after asking', async () => {
    vi.mocked(mfa.listAuthenticators).mockResolvedValue([
      { id: 'factor-1', addedAt: '2026-12-10T03:00:00.000Z' },
    ]);
    vi.mocked(mfa.removeAuthenticator).mockResolvedValue();
    const user = userEvent.setup();
    renderWithProviders(<TwoFactorSettings />);

    await user.click(await screen.findByRole('button', { name: 'Turn off two-step sign-in' }));
    vi.mocked(mfa.listAuthenticators).mockResolvedValue([]);
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Turn off two-step sign-in' }),
    );

    expect(mfa.removeAuthenticator).toHaveBeenCalledWith('factor-1');
    expect(
      await screen.findByRole('button', { name: 'Set up two-step sign-in' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('says so when authenticator apps are off for the store', async () => {
    vi.mocked(mfa.startEnrolment).mockRejectedValue(
      new AuthApiError('off', 422, 'mfa_totp_enroll_not_enabled'),
    );
    const user = userEvent.setup();
    renderWithProviders(<TwoFactorSettings />);

    await user.click(await screen.findByRole('button', { name: 'Set up two-step sign-in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Authenticator apps aren’t turned on',
    );
  });
});
