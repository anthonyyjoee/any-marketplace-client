import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../messages/en.json';
import { PageError } from './PageError';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={`/en${href === '/' ? '' : href}`}>{children}</a>
  ),
}));

function renderError(area?: 'store' | 'admin') {
  const retry = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <PageError retry={retry} area={area} />
    </NextIntlClientProvider>,
  );
  return retry;
}

describe('PageError', () => {
  it('apologises, tries the page again and links home', async () => {
    const retry = renderError();

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute(
      'href',
      '/en',
    );
  });

  it('links to the dashboard in the admin', () => {
    renderError('admin');

    expect(screen.getByRole('link', { name: 'Go to the dashboard' })).toHaveAttribute(
      'href',
      '/admin',
    );
  });
});
