import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';

import { FALLBACK_STORE_PROFILE } from '@/features/store-profile';

import id from '../../../messages/id.json';
import { WhatsAppButton } from './WhatsAppButton';

describe('WhatsAppButton', () => {
  it('opens a chat with the store with a greeting in the page language', () => {
    render(
      <NextIntlClientProvider locale="id" messages={id}>
        <WhatsAppButton
          profile={{ ...FALLBACK_STORE_PROFILE, name: 'Toko Kopi', whatsapp: '+6281234567890' }}
        />
      </NextIntlClientProvider>,
    );

    const link = screen.getByRole('link', { name: 'Chat via WhatsApp' });
    const url = new URL(link.getAttribute('href') ?? '');
    expect(url.pathname).toBe('/6281234567890');
    expect(url.searchParams.get('text')).toBe('Halo Toko Kopi, saya ingin bertanya.');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('is not shown when the store has no WhatsApp number', () => {
    const { container } = render(
      <NextIntlClientProvider locale="id" messages={id}>
        <WhatsAppButton profile={{ ...FALLBACK_STORE_PROFILE, whatsapp: null }} />
      </NextIntlClientProvider>,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
