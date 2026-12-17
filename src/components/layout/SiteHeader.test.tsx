import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../messages/en.json';
import { SiteHeader } from './SiteHeader';

vi.mock('next/navigation', () => ({ useParams: () => ({}) }));

vi.mock('@/i18n/navigation', () => ({
  usePathname: () => '/',
  Link: ({
    href,
    locale = 'en',
    ...props
  }: Omit<ComponentProps<'a'>, 'href'> & {
    href: string | { pathname: string };
    locale?: string;
  }) => <a href={`/${locale}${typeof href === 'string' ? href : href.pathname}`} {...props} />,
}));

describe('SiteHeader', () => {
  it('links home, to the products and to each language, with the cart slot', () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <SiteHeader cart={<a href="/en/cart">Cart</a>} />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/en/');
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/en/products');
    expect(screen.getByRole('link', { name: 'Cart' })).toHaveAttribute('href', '/en/cart');
    expect(screen.getByRole('link', { name: 'id Bahasa Indonesia' })).toBeInTheDocument();
  });

  it('has the square mark for small phones beside the full logo', () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <SiteHeader cart={null} />
      </NextIntlClientProvider>,
    );

    const images = screen
      .getAllByRole('img', { hidden: true })
      .map((img) => img.getAttribute('src'));
    expect(images.some((src) => src?.includes('icon.png'))).toBe(true);
    expect(images.some((src) => src?.includes('logo.svg'))).toBe(true);
  });
});
