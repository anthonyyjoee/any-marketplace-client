import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Profile } from '@/features/checkout';
import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import { deleteAccount, fetchAccountExport, updateProfile } from '../account.api';
import { saveFile } from '../save-file';
import { ProfileSettings } from './ProfileSettings';

const fetchProfile = vi.hoisted(() => vi.fn());

const signOut = vi.hoisted(() => vi.fn());
const router = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));

vi.mock('../account.api', () => ({
  updateProfile: vi.fn(),
  fetchAccountExport: vi.fn(),
  deleteAccount: vi.fn(),
}));
vi.mock('@/lib/supabase/browser', () => ({
  getSupabaseBrowserClient: () => ({ auth: { signOut } }),
}));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  useRouter: () => router,
}));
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
  vi.mocked(deleteAccount).mockReset();
  signOut.mockReset().mockResolvedValue({ error: null });
  router.replace.mockReset();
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

  it('deletes the account after confirming, signs out and leaves', async () => {
    vi.mocked(deleteAccount).mockResolvedValue();
    renderWithProviders(<ProfileSettings />);

    await userEvent.click(await screen.findByRole('button', { name: 'Delete my account' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete your account?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete my account' }));

    expect(await screen.findByText('Your account is deleted')).toBeInTheDocument();
    expect(signOut).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Go to the home page' }));
    expect(router.replace).toHaveBeenCalledWith('/');
  });

  it('explains that an order in progress blocks deletion', async () => {
    vi.mocked(deleteAccount).mockRejectedValue(
      new ApiError(409, { error: { code: 'ACCOUNT_HAS_OPEN_ORDERS', message: 'Open order' } }),
    );
    renderWithProviders(<ProfileSettings />);

    await userEvent.click(await screen.findByRole('button', { name: 'Delete my account' }));
    const dialog = await screen.findByRole('dialog');
    const confirm = within(dialog).getByRole('button', { name: 'Delete my account' });
    await userEvent.click(confirm);

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'You still have an order in progress',
    );
    expect(within(dialog).getByRole('link', { name: 'See my orders' })).toHaveAttribute(
      'href',
      '/account/orders',
    );
    expect(confirm).toBeDisabled();
    expect(signOut).not.toHaveBeenCalled();
  });
});
