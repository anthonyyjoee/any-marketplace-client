import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Profile } from '@/features/checkout';
import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import { fetchAccountExport, updateProfile } from '../account.api';
import { saveFile } from '../save-file';
import { ProfileSettings } from './ProfileSettings';

const fetchProfile = vi.hoisted(() => vi.fn());

vi.mock('../account.api', () => ({ updateProfile: vi.fn(), fetchAccountExport: vi.fn() }));
vi.mock('../save-file', () => ({ saveFile: vi.fn() }));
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
  vi.mocked(fetchAccountExport).mockReset();
  vi.mocked(saveFile).mockReset();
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

  it('downloads the account data as a JSON file named by the Jakarta date', async () => {
    vi.mocked(fetchAccountExport).mockResolvedValue({
      exportedAt: '2026-12-10T18:30:00.000Z',
      profile,
      consent: { acceptedAt: null },
      addresses: [],
      orders: [],
    });
    renderWithProviders(<ProfileSettings />);

    await userEvent.click(await screen.findByRole('button', { name: 'Download my data' }));

    await vi.waitFor(() => expect(saveFile).toHaveBeenCalledOnce());
    const [blob, filename] = vi.mocked(saveFile).mock.calls[0] ?? [];
    expect(filename).toBe('account-data-2026-12-11.json');
    expect(JSON.parse(await (blob as Blob).text())).toMatchObject({ profile: { id: 'u1' } });
  });

  it('shows why the download failed', async () => {
    vi.mocked(fetchAccountExport).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithProviders(<ProfileSettings />);

    await userEvent.click(await screen.findByRole('button', { name: 'Download my data' }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(saveFile).not.toHaveBeenCalled();
  });

  it('writes the deletion request as an email from the account', async () => {
    renderWithProviders(<ProfileSettings />);

    const link = await screen.findByRole('link', { name: 'Request account deletion' });
    const href = new URL(link.getAttribute('href') ?? '');
    expect(href.protocol).toBe('mailto:');
    expect(href.searchParams.get('subject')).toBe('Account deletion request');
    expect(href.searchParams.get('body')).toContain('siti@example.com');
  });
});
