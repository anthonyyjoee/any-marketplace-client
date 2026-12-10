import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../messages/en.json';
import { LanguageSwitcher } from './LanguageSwitcher';

vi.mock('next/navigation', () => ({ useParams: () => ({ slug: 'kopi-gayo' }) }));

// Resolves hrefs the way next-intl does for a /products/[slug] route: /<locale>/<path>.
vi.mock('@/i18n/navigation', () => ({
  usePathname: () => '/products/[slug]',
  Link: ({
    href,
    locale,
    ...props
  }: ComponentProps<'a'> & {
    href: { pathname: string; params: Record<string, string> };
    locale: string;
  }) => (
    <a href={`/${locale}${href.pathname.replace('[slug]', href.params.slug ?? '')}`} {...props} />
  ),
}));

function renderSwitcher() {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <LanguageSwitcher />
    </NextIntlClientProvider>,
  );
}

describe('LanguageSwitcher', () => {
  it('links to the current page in every language', () => {
    renderSwitcher();

    expect(screen.getByRole('link', { name: 'id Bahasa Indonesia' })).toHaveAttribute(
      'href',
      '/id/products/kopi-gayo',
    );
    expect(screen.getByRole('link', { name: 'en English' })).toHaveAttribute(
      'href',
      '/en/products/kopi-gayo',
    );
  });

  it('marks the current language', () => {
    renderSwitcher();

    expect(screen.getByRole('link', { name: 'en English' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('link', { name: 'id Bahasa Indonesia' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('is a labelled navigation landmark', () => {
    renderSwitcher();

    expect(screen.getByRole('navigation', { name: 'Choose language' })).toBeInTheDocument();
  });
});
