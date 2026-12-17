import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { FALLBACK_STORE_PROFILE } from '@/features/store-profile';

import id from '../../../../messages/id.json';
import { LegalPage } from './LegalPage';

vi.mock('next-intl/server', async () => {
  const { createTranslator } = await import('next-intl');
  const messages = (await import('../../../../messages/id.json')).default;
  return {
    getTranslations: ({ locale, namespace }: { locale: 'id'; namespace: 'legal' }) =>
      Promise.resolve(createTranslator({ locale, messages, namespace })),
  };
});

const store = vi.hoisted(() => ({ getStoreProfile: vi.fn() }));
vi.mock('@/features/store-profile/server', () => store);

const profile = {
  ...FALLBACK_STORE_PROFILE,
  name: 'Toko Kopi',
  email: 'halo@toko.example',
  whatsapp: '+6281234567890',
};

vi.mock('@/i18n/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/id${href}`} {...props} />
  ),
}));

describe('LegalPage', () => {
  it('shows the page title, its sections and the store details in the text', async () => {
    store.getStoreProfile.mockResolvedValue(profile);
    render(
      <NextIntlClientProvider locale="id" messages={id}>
        {await LegalPage({ page: 'refund', locale: 'id' })}
      </NextIntlClientProvider>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Kebijakan Pengembalian Dana' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/^Terakhir diperbarui/)).toBeInTheDocument();
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(Object.values(id.legal.refund.sections).map((s) => s.heading));
    expect(screen.getByText(/halo@toko\.example atau WhatsApp 0812-3456-7890/)).toBeInTheDocument();
    expect(
      screen.getByText('Kebijakan Pengembalian Dana', { selector: '[aria-current]' }),
    ).toBeInTheDocument();
  });

  it('leaves WhatsApp out of the text when the store has no number', async () => {
    store.getStoreProfile.mockResolvedValue({ ...profile, whatsapp: null });
    render(
      <NextIntlClientProvider locale="id" messages={id}>
        {await LegalPage({ page: 'refund', locale: 'id' })}
      </NextIntlClientProvider>,
    );

    expect(screen.getByText(/halo@toko\.example dengan nomor pesanan Anda/)).toBeInTheDocument();
    expect(screen.queryByText(/WhatsApp/)).not.toBeInTheDocument();
  });
});
