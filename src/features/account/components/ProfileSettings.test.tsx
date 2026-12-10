import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Profile } from '@/features/checkout';
import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import { updateProfile } from '../account.api';
import { ProfileSettings } from './ProfileSettings';

const fetchProfile = vi.hoisted(() => vi.fn());

vi.mock('../account.api', () => ({ updateProfile: vi.fn() }));
vi.mock('@/features/checkout/checkout.api', () => ({ fetchProfile }));

const profile: Profile = {
  id: 'u1',
  email: 'siti@example.com',
  name: 'Siti',
  phone: null,
  role: 'customer',
  locale: 'id',
  createdAt: '2026-12-01T00:00:00.000Z',
};

beforeEach(() => {
  fetchProfile.mockReset().mockResolvedValue(profile);
  vi.mocked(updateProfile).mockReset();
});

describe('ProfileSettings', () => {
  it('saves the name, phone and email language', async () => {
    vi.mocked(updateProfile).mockResolvedValue({
      ...profile,
      phone: '+6281234567890',
      locale: 'en',
    });
    renderWithProviders(<ProfileSettings />);

    expect(await screen.findByLabelText('Email')).toHaveValue('siti@example.com');
    await userEvent.type(screen.getByLabelText('Phone number'), '0812 3456 7890');
    await chooseOption(userEvent, 'Email language', 'English');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Your details are saved.')).toBeInTheDocument();
    expect(updateProfile).toHaveBeenCalledWith({
      name: 'Siti',
      phone: '+6281234567890',
      locale: 'en',
    });
  });

  it('writes the data requests as emails from the account', async () => {
    renderWithProviders(<ProfileSettings />);

    const link = await screen.findByRole('link', { name: 'Request account deletion' });
    const href = new URL(link.getAttribute('href') ?? '');
    expect(href.protocol).toBe('mailto:');
    expect(href.searchParams.get('subject')).toBe('Account deletion request');
    expect(href.searchParams.get('body')).toContain('siti@example.com');
  });
});
