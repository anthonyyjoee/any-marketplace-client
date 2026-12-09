import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { AdminLanguageSwitcher } from './AdminLanguageSwitcher';

vi.mock('../language.actions', () => ({ setAdminLocale: vi.fn() }));

describe('AdminLanguageSwitcher', () => {
  it('offers each language, marking the current one', () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <AdminLanguageSwitcher />
      </NextIntlClientProvider>,
    );

    const form = screen.getByRole('form', { name: 'Choose language' });
    expect(form).toContainElement(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Bahasa Indonesia' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Bahasa Indonesia' })).toHaveAttribute('value', 'id');
  });
});
