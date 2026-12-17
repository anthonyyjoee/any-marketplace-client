import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as api from '../settings.api';
import { StoreSettings } from './StoreSettings';

vi.mock('../settings.api');

const settings = {
  profile: {
    name: 'Toko Kopi',
    email: 'halo@toko.example',
    whatsapp: '+6281234567890',
    address: 'Bandung',
  },
  social: { instagram: null, tiktok: null, facebook: null, youtube: null },
  emailSender: { name: 'Toko Kopi', replyTo: null },
  senderAddress: 'orders@toko.example',
};

beforeEach(() => {
  vi.mocked(api.fetchStoreSettings).mockResolvedValue(settings);
});

describe('StoreSettings', () => {
  it('saves the profile and sender, sending WhatsApp as E.164', async () => {
    vi.mocked(api.saveStoreSettings).mockImplementation((input) =>
      Promise.resolve({ social: settings.social, ...input, senderAddress: 'orders@toko.example' }),
    );
    const user = userEvent.setup();
    renderWithProviders(<StoreSettings />);

    expect(await screen.findByLabelText('WhatsApp')).toHaveValue('0812-3456-7890');
    expect(screen.getByText(/sent from orders@toko\.example/)).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Sender name'));
    await user.type(screen.getByLabelText('Sender name'), 'Kopi Nusantara');
    await user.type(screen.getByLabelText('Replies go to'), 'cs@toko.example');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(api.saveStoreSettings).toHaveBeenCalledWith({
      profile: settings.profile,
      social: settings.social,
      emailSender: { name: 'Kopi Nusantara', replyTo: 'cs@toko.example' },
    });
    expect(await screen.findByText('Saved.')).toBeInTheDocument();
  });

  it('saves the social links the store shows, and refuses one that isn’t a full link', async () => {
    vi.mocked(api.saveStoreSettings).mockImplementation((input) =>
      Promise.resolve({ social: settings.social, ...input, senderAddress: null }),
    );
    const user = userEvent.setup();
    renderWithProviders(<StoreSettings />);

    await user.type(await screen.findByLabelText('Instagram'), 'instagram.com/tokokopi');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Paste the full https:// address of the profile.')).toBeInTheDocument();
    expect(api.saveStoreSettings).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText('Instagram'));
    await user.type(screen.getByLabelText('Instagram'), 'https://www.instagram.com/tokokopi');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(api.saveStoreSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        social: { ...settings.social, instagram: 'https://www.instagram.com/tokokopi' },
      }),
    );
  });

  it('refuses a sender name that would break the From header', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StoreSettings />);

    await user.clear(await screen.findByLabelText('Sender name'));
    await user.type(screen.getByLabelText('Sender name'), 'Toko <a@b.c>');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText("Don't use quotes, < > or backslashes.")).toBeInTheDocument();
    expect(api.saveStoreSettings).not.toHaveBeenCalled();
  });

  it('says when emails are not really sent', async () => {
    vi.mocked(api.fetchStoreSettings).mockResolvedValue({ ...settings, senderAddress: null });
    renderWithProviders(<StoreSettings />);

    expect(await screen.findByText(/aren't really sent here/)).toBeInTheDocument();
  });
});
