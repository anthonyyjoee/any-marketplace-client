import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../messages/en.json';
import { Breadcrumbs } from './Breadcrumbs';

vi.mock('@/i18n/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/en${href}`} {...props} />
  ),
}));

describe('Breadcrumbs', () => {
  it('links the pages before the current one and marks the current page', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <Breadcrumbs
          items={[
            { name: 'Products', href: '/products' },
            { name: 'Cart', href: '/cart' },
          ]}
        />
      </NextIntlClientProvider>,
    );

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav).toContainElement(screen.getByRole('link', { name: 'Home' }));
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/en/products');
    expect(screen.queryByRole('link', { name: 'Cart' })).not.toBeInTheDocument();
    expect(screen.getByText('Cart')).toHaveAttribute('aria-current', 'page');

    const jsonLd = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')?.innerHTML ?? '{}',
    ) as { itemListElement: { name: string }[] };
    expect(jsonLd.itemListElement.map((item) => item.name)).toEqual(['Home', 'Products', 'Cart']);
  });
});
