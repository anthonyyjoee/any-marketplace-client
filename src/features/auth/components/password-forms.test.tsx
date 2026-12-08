import { AuthApiError, AuthSessionMissingError } from '@supabase/supabase-js';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { AuthCard } from './AuthCard';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { GoogleSignIn } from './GoogleSignIn';
import { ResetPasswordForm } from './ResetPasswordForm';

const mocks = vi.hoisted(() => ({
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signInWithOAuth: vi.fn(),
}));

vi.mock('@/lib/supabase/browser', () => ({
  getSupabaseBrowserClient: () => ({ auth: mocks }),
}));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: ComponentProps<'a'>) => <a href={`/en${href ?? ''}`} {...props} />,
}));

function renderWithIntl(ui: ReactNode) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      {ui}
    </NextIntlClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ForgotPasswordForm', () => {
  it('sends a reset link that comes back through the callback', async () => {
    mocks.resetPasswordForEmail.mockResolvedValue({ error: null });
    renderWithIntl(<ForgotPasswordForm resetPath="/en/reset-password" />);
    await userEvent.type(screen.getByLabelText(en.auth.fields.email), 'sari@example.com');
    await userEvent.click(screen.getByRole('button', { name: en.auth.forgotPassword.submit }));

    expect(await screen.findByRole('status')).toHaveTextContent('sari@example.com');
    expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith('sari@example.com', {
      redirectTo: 'http://localhost:3000/auth/callback?next=%2Fen%2Freset-password',
    });
  });

  it('shows a translated error when rate limited', async () => {
    mocks.resetPasswordForEmail.mockResolvedValue({
      error: new AuthApiError('slow down', 429, 'over_email_send_rate_limit'),
    });
    renderWithIntl(<ForgotPasswordForm resetPath="/en/reset-password" />);
    await userEvent.type(screen.getByLabelText(en.auth.fields.email), 'sari@example.com');
    await userEvent.click(screen.getByRole('button', { name: en.auth.forgotPassword.submit }));

    expect(await screen.findByRole('alert')).toHaveTextContent(en.auth.errors.rateLimited);
  });
});

describe('ResetPasswordForm', () => {
  async function submit(password: string, confirmPassword: string) {
    renderWithIntl(<ResetPasswordForm />);
    await userEvent.type(screen.getByLabelText(en.auth.fields.newPassword), password);
    await userEvent.type(screen.getByLabelText(en.auth.fields.confirmPassword), confirmPassword);
    await userEvent.click(screen.getByRole('button', { name: en.auth.resetPassword.submit }));
  }

  it('checks that both passwords match', async () => {
    await submit('rahasia123', 'rahasia124');
    expect(await screen.findByText(en.auth.validation.passwordsDontMatch)).toBeInTheDocument();
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it('saves the new password and offers a way back to the store', async () => {
    mocks.updateUser.mockResolvedValue({ error: null });
    await submit('rahasia123', 'rahasia123');

    expect(await screen.findByRole('status')).toHaveTextContent(en.auth.resetPassword.done);
    expect(screen.getByRole('link', { name: en.auth.resetPassword.continue })).toBeInTheDocument();
    expect(mocks.updateUser).toHaveBeenCalledWith({ password: 'rahasia123' });
  });

  it('shows a translated error when the link has expired', async () => {
    // What supabase-js returns when the page was opened without a valid reset link.
    mocks.updateUser.mockResolvedValue({ error: new AuthSessionMissingError() });
    await submit('rahasia123', 'rahasia123');
    expect(await screen.findByRole('alert')).toHaveTextContent(en.auth.errors.linkInvalid);
  });
});

describe('GoogleSignIn', () => {
  it('starts Google sign-in with the callback as redirect', async () => {
    mocks.signInWithOAuth.mockResolvedValue({ error: null });
    renderWithIntl(<GoogleSignIn next="/en/cart" />);
    await userEvent.click(screen.getByRole('button', { name: en.auth.google.continue }));

    expect(mocks.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'http://localhost:3000/auth/callback?next=%2Fen%2Fcart' },
    });
  });
});

describe('AuthCard', () => {
  it('renders the title as the only heading, with the footer', () => {
    render(
      <AuthCard
        title="Sign in"
        description="Welcome back"
        footer={<a href="/en/register">Create one</a>}
      >
        <form />
      </AuthCard>,
    );
    // One heading only: a heading nested in another is invalid HTML and breaks hydration.
    expect(screen.getAllByRole('heading')).toEqual([
      screen.getByRole('heading', { level: 1, name: 'Sign in' }),
    ]);
    expect(screen.getByRole('link', { name: 'Create one' })).toBeInTheDocument();
  });
});
