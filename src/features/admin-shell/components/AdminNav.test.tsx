import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { AdminNav } from './AdminNav';

const pathname = vi.hoisted(() => ({ current: '/admin' }));
vi.mock('next/navigation', () => ({ usePathname: () => pathname.current }));

function renderNav(path: string) {
  pathname.current = path;
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <AdminNav />
    </NextIntlClientProvider>,
  );
}

describe('AdminNav', () => {
  it('is a labelled list of the admin sections', () => {
    renderNav('/admin');

    expect(screen.getByRole('navigation', { name: 'Admin menu' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/admin');
  });

  it('marks the section being viewed as the current page', () => {
    renderNav('/admin');

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });

  it('does not mark home on another section', () => {
    renderNav('/admin/products');

    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });
});
