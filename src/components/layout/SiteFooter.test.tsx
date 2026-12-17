import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { brand } from '@/config/brand';
import { FALLBACK_STORE_PROFILE } from '@/features/store-profile';
import type { StoreProfile } from '@/features/store-profile';

import en from '../../../messages/en.json';
import { SiteFooter } from './SiteFooter';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/en${href}`} {...props} />
  ),
}));

const profile: StoreProfile = {
  name: 'Toko Kopi',
  email: 'halo@toko.example',
  whatsapp: '+6281234567890',
  address: 'Jl. Braga 1, Bandung',
  social: { instagram: 'https://instagram.com/store', tiktok: null, facebook: null, youtube: null },
};

function renderFooter(store: StoreProfile = profile) {
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <SiteFooter profile={store} />
    </NextIntlClientProvider>,
  );
}

describe('SiteFooter', () => {
  it('shows the contact details the admin saved', () => {
    renderFooter();

    expect(screen.getByText(brand.tagline.en)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'halo@toko.example' })).toHaveAttribute(
      'href',
      'mailto:halo@toko.example',
    );
    expect(screen.getByRole('link', { name: 'WhatsApp 0812-3456-7890' })).toHaveAttribute(
      'href',
      'https://wa.me/6281234567890',
    );
    expect(screen.getByText('Jl. Braga 1, Bandung')).toBeInTheDocument();
    expect(screen.getByText(/Toko Kopi/)).toBeInTheDocument();
  });

  it('leaves WhatsApp out when the store has no number', () => {
    renderFooter({ ...FALLBACK_STORE_PROFILE, whatsapp: null });

    expect(screen.queryByRole('link', { name: /WhatsApp/ })).not.toBeInTheDocument();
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
