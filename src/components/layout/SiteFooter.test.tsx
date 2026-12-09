import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import { brand } from '@/config/brand';
import type * as BrandModule from '@/config/brand';
import { formatPhone } from '@/lib/format';

import en from '../../../messages/en.json';
import { SiteFooter } from './SiteFooter';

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
});
