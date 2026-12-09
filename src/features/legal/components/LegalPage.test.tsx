import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { brand } from '@/config/brand';
import { formatPhone } from '@/lib/format';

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

vi.mock('@/i18n/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/id${href}`} {...props} />
  ),
}));

describe('LegalPage', () => {
  it('shows the page title, its sections and the store details in the text', async () => {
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
    expect(
      screen.getByText(
        new RegExp(`${brand.contact.email} atau WhatsApp ${formatPhone(brand.contact.whatsapp)}`),
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Kebijakan Pengembalian Dana', { selector: '[aria-current]' }),
    ).toBeInTheDocument();
  });
});
