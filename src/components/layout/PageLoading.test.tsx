import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';

import en from '../../../messages/en.json';
import { PageLoading } from './PageLoading';

describe('PageLoading', () => {
  it('tells screen readers the page is loading and hides the placeholders', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <PageLoading />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(2);
  });

  it('fits inside the admin shell without its own page margins', () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <PageLoading variant="panel" />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('status')).not.toHaveClass('max-w-6xl');
  });
});
