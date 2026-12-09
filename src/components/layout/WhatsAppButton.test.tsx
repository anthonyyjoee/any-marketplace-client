import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';

import { brand } from '@/config/brand';

import id from '../../../messages/id.json';
import { WhatsAppButton } from './WhatsAppButton';

describe('WhatsAppButton', () => {
  it('opens a chat with the store with a greeting in the page language', () => {
    render(
      <NextIntlClientProvider locale="id" messages={id}>
        <WhatsAppButton />
      </NextIntlClientProvider>,
    );

    const link = screen.getByRole('link', { name: 'Chat via WhatsApp' });
    const url = new URL(link.getAttribute('href') ?? '');
    expect(url.pathname).toBe(`/${brand.contact.whatsapp.replace(/\D/g, '')}`);
    expect(url.searchParams.get('text')).toBe(`Halo ${brand.name}, saya ingin bertanya.`);
    expect(link).toHaveAttribute('target', '_blank');
  });
});
