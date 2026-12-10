import { AuthApiError } from '@supabase/supabase-js';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock('@/lib/supabase/browser', () => ({
  getSupabaseBrowserClient: () => ({
    auth: { signInWithPassword: mocks.signInWithPassword, signUp: mocks.signUp },
  }),
}));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={`/en${href}`}>{children}</a>
  ),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace, refresh: mocks.refresh }),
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

describe('LoginForm', () => {
  it('shows translated validation messages without calling Supabase', async () => {
    renderWithIntl(<LoginForm next="/en" />);
    await userEvent.click(screen.getByRole('button', { name: en.auth.login.submit }));

    expect(await screen.findAllByText(en.auth.validation.required)).toHaveLength(2);
    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });

  it('signs in and goes to next', async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });
    renderWithIntl(<LoginForm next="/en/cart" />);
    await userEvent.type(screen.getByLabelText(en.auth.fields.email), 'sari@example.com');
    await userEvent.type(screen.getByLabelText(en.auth.fields.password), 'rahasia123');
    await userEvent.click(screen.getByRole('button', { name: en.auth.login.submit }));

    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'sari@example.com',
      password: 'rahasia123',
    });
    expect(mocks.replace).toHaveBeenCalledWith('/en/cart');
  });

  it('shows a translated error for wrong credentials', async () => {
    mocks.signInWithPassword.mockResolvedValue({
      error: new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'),
    });
    renderWithIntl(<LoginForm next="/en" />);
    await userEvent.type(screen.getByLabelText(en.auth.fields.email), 'sari@example.com');
    await userEvent.type(screen.getByLabelText(en.auth.fields.password), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: en.auth.login.submit }));

    expect(await screen.findByRole('alert')).toHaveTextContent(en.auth.errors.invalidCredentials);
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});

async function fillRegister({ consent = true } = {}) {
  await userEvent.type(screen.getByLabelText(en.auth.fields.name), 'Sari');
  await userEvent.type(screen.getByLabelText(en.auth.fields.email), 'sari@example.com');
  await userEvent.type(screen.getByLabelText(en.auth.fields.password), 'rahasia123');
  if (consent) await userEvent.click(screen.getByRole('checkbox'));
}

describe('RegisterForm', () => {
  it('requires accepting the terms and privacy policy', async () => {
    renderWithIntl(<RegisterForm next="/en" />);
    await fillRegister({ consent: false });
    await userEvent.click(screen.getByRole('button', { name: en.auth.register.submit }));

    expect(await screen.findByText(en.auth.validation.consentRequired)).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('link', { name: 'privacy policy' })).toHaveAttribute(
      'href',
      '/en/privacy',
    );
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it('asks the user to check their email when confirmation is on', async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
    renderWithIntl(<RegisterForm next="/en" />);
    await fillRegister();
    await userEvent.click(screen.getByRole('button', { name: en.auth.register.submit }));

    expect(await screen.findByRole('status')).toHaveTextContent(en.auth.register.checkEmailTitle);
    expect(mocks.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'sari@example.com',
        options: expect.objectContaining({
          data: { name: 'Sari', locale: 'en', consentedAt: expect.any(String) as string },
        }) as unknown,
      }),
    );
  });

  it('goes straight to next when Supabase returns a session', async () => {
    mocks.signUp.mockResolvedValue({ data: { session: {} }, error: null });
    renderWithIntl(<RegisterForm next="/en/cart" />);
    await fillRegister();
    await userEvent.click(screen.getByRole('button', { name: en.auth.register.submit }));

    await vi.waitFor(() => expect(mocks.replace).toHaveBeenCalledWith('/en/cart'));
  });

  it('shows a translated error when the account exists', async () => {
    mocks.signUp.mockResolvedValue({
      data: { session: null },
      error: new AuthApiError('User already registered', 422, 'user_already_exists'),
    });
    renderWithIntl(<RegisterForm next="/en" />);
    await fillRegister();
    await userEvent.click(screen.getByRole('button', { name: en.auth.register.submit }));

    expect(await screen.findByRole('alert')).toHaveTextContent(en.auth.errors.userExists);
  });
});
