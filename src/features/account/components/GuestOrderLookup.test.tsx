import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import { lookupOrder } from '../account.api';
import { customerOrder } from '../account.fixtures';
import { GuestOrderLookup } from './GuestOrderLookup';

vi.mock('../account.api', () => ({ lookupOrder: vi.fn() }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: unknown }) => (
    <a href={typeof href === 'string' ? href : '/en/login'} {...props} />
  ),
  getPathname: ({ href }: { href: string }) => `/en${href}`,
}));

beforeEach(() => {
  vi.mocked(lookupOrder).mockReset();
});

describe('GuestOrderLookup', () => {
  it('finds the order by the number from the email link and the email', async () => {
    vi.mocked(lookupOrder).mockResolvedValue(customerOrder());
    renderWithProviders(<GuestOrderLookup number="INV-20261210-0001" />);

    expect(screen.getByLabelText('Order number')).toHaveValue('INV-20261210-0001');
    await userEvent.type(screen.getByLabelText('Email'), 'budi@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Find order' }));

    expect(await screen.findByText('Order INV-20261210-0001')).toBeInTheDocument();
    expect(screen.getByText('Courier: JNE REG')).toBeInTheDocument();
    expect(lookupOrder).toHaveBeenCalledWith('en', {
      number: 'INV-20261210-0001',
      email: 'budi@example.com',
    });
  });

  it('says when nothing matches, and when there were too many tries', async () => {
    vi.mocked(lookupOrder)
      .mockRejectedValueOnce(new ApiError(404, { error: { code: 'NOT_FOUND', message: 'x' } }))
      .mockRejectedValueOnce(new ApiError(429, { error: { code: 'RATE_LIMITED', message: 'x' } }));
    renderWithProviders(<GuestOrderLookup number="INV-1" />);

    await userEvent.type(screen.getByLabelText('Email'), 'budi@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Find order' }));
    expect(
      await screen.findByText('No order matches this number and email. Check both and try again.'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Find order' }));
    expect(
      await screen.findByText('Too many attempts. Please wait a moment and try again.'),
    ).toBeInTheDocument();
  });
});
