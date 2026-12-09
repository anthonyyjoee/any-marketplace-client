import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import { brand } from '@/config/brand';

import en from '../../../../messages/en.json';
import { AdminShell } from './AdminShell';

vi.mock('../language.actions', () => ({ setAdminLocale: vi.fn() }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/admin',
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

function renderShell() {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <AdminShell userLabel="owner@example.test">
        <h1>Orders</h1>
      </AdminShell>
    </NextIntlClientProvider>,
  );
}

describe('AdminShell', () => {
  it('shows the store, who is signed in, the sections, the language and a way to sign out', () => {
    renderShell();

    expect(screen.getByRole('link', { name: brand.name })).toHaveAttribute('href', '/admin');
    expect(screen.getByText('owner@example.test')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Admin menu' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'Choose language' })).toBeInTheDocument();
  });

  it('puts the page in the main landmark, which the skip link jumps to', () => {
    renderShell();

    const main = screen.getByRole('main');
    expect(main).toContainElement(screen.getByRole('heading', { name: 'Orders' }));
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      `#${main.id}`,
    );
  });
});
