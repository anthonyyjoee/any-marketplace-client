import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../messages/en.json';
import { PageError } from './PageError';

const reportError = vi.hoisted(() => vi.fn());
vi.mock('@/lib/monitoring', () => ({ reportError }));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={`/en${href === '/' ? '' : href}`}>{children}</a>
  ),
}));

function renderError(area?: 'store' | 'admin', error: unknown = new Error('boom')) {
  const retry = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <PageError error={error} retry={retry} area={area} />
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

  it('reports the error it caught', () => {
    const error = new Error('API unreachable');
    renderError('store', error);

    expect(reportError).toHaveBeenCalledWith(error);
  });

  it('links to the dashboard in the admin', () => {
    renderError('admin');

    expect(screen.getByRole('link', { name: 'Go to the dashboard' })).toHaveAttribute(
      'href',
      '/admin',
    );
  });
});
