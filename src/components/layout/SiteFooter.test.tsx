import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { brand } from '@/config/brand';
import type * as BrandModule from '@/config/brand';
import { formatPhone } from '@/lib/format';

import en from '../../../messages/en.json';
import { SiteFooter } from './SiteFooter';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/en${href}`} {...props} />
  ),
}));

vi.mock('@/config/brand', async (importOriginal) => {
  const { brand: original } = await importOriginal<typeof BrandModule>();
  return {
    brand: {
      ...original,
      social: { ...original.social, instagram: 'https://instagram.com/store', tiktok: null },
    },
  };
});

function renderFooter() {
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <SiteFooter />
    </NextIntlClientProvider>,
  );
}

describe('SiteFooter', () => {
  it('shows the contact details from brand.ts', () => {
    renderFooter();

    expect(screen.getByText(brand.tagline.en)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: brand.contact.email })).toHaveAttribute(
      'href',
      `mailto:${brand.contact.email}`,
    );
    expect(
      screen.getByRole('link', { name: `WhatsApp ${formatPhone(brand.contact.whatsapp)}` }),
    ).toHaveAttribute('href', `https://wa.me/${brand.contact.whatsapp.replace(/\D/g, '')}`);
  });

  it('lists only the social profiles that are set', () => {
    renderFooter();

    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://instagram.com/store',
    );
    expect(screen.queryByRole('link', { name: 'TikTok' })).not.toBeInTheDocument();
  });

  it('links to every legal page', () => {
    renderFooter();

    const legal = screen.getByRole('navigation', { name: 'Legal information' });
    expect(legal).toContainElement(screen.getByRole('link', { name: 'Terms and Conditions' }));
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/en/privacy',
    );
    expect(screen.getByRole('link', { name: 'Refund Policy' })).toHaveAttribute(
      'href',
      '/en/refund-policy',
    );
    expect(screen.getByRole('link', { name: 'Shipping Policy' })).toHaveAttribute(
      'href',
      '/en/shipping-policy',
    );
  });
});
