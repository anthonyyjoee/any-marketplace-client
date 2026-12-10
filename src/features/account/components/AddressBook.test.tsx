import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { createAddress, deleteAddress, fetchAddresses, updateAddress } from '../account.api';
import type { Address } from '../account.types';
import { AddressBook } from './AddressBook';

const searchDestinations = vi.hoisted(() => vi.fn());

vi.mock('../account.api', () => ({
  fetchAddresses: vi.fn(),
  createAddress: vi.fn(),
  updateAddress: vi.fn(),
  deleteAddress: vi.fn(),
}));
// The area search the address form shares with checkout.
vi.mock('@/features/checkout/checkout.api', () => ({ searchDestinations }));

const destination = {
  id: 17544,
  province: 'DKI JAKARTA',
  city: 'JAKARTA SELATAN',
  district: 'KEBAYORAN BARU',
  subdistrict: 'SELONG',
  postalCode: '12110',
};

function address(overrides: Partial<Address> = {}): Address {
  return {
    id: 'a1',
    recipient: 'Budi',
    phone: '+6281234567890',
    line: 'Jl. Senopati 10',
    destination,
    isDefault: true,
    createdAt: '2026-12-10T03:00:00.000Z',
    ...overrides,
  };
}

beforeEach(() => {
  for (const fn of [fetchAddresses, createAddress, updateAddress, deleteAddress]) {
    vi.mocked(fn).mockReset();
  }
  searchDestinations
    .mockReset()
    .mockResolvedValue([
      { ...destination, label: 'SELONG, KEBAYORAN BARU, JAKARTA SELATAN, DKI JAKARTA, 12110' },
    ]);
});

describe('AddressBook', () => {
  it('lists the addresses with the default marked', async () => {
    vi.mocked(fetchAddresses).mockResolvedValue([
      address(),
      address({ id: 'a2', recipient: 'Siti', isDefault: false }),
    ]);
    renderWithProviders(<AddressBook />);

    const [first, second] = within(
      await screen.findByRole('list', { name: 'Saved addresses' }),
    ).getAllByRole('listitem');
    expect(within(first as HTMLElement).getByText('Default')).toBeInTheDocument();
    expect(within(second as HTMLElement).getByText('Siti')).toBeInTheDocument();

    await userEvent.click(
      within(second as HTMLElement).getByRole('button', { name: 'Make default' }),
    );
    expect(updateAddress).toHaveBeenCalledWith('a2', { isDefault: true });
  });

  it('adds an address found through the area search', async () => {
    vi.mocked(fetchAddresses).mockResolvedValue([]);
    vi.mocked(createAddress).mockResolvedValue(address());
    renderWithProviders(<AddressBook />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add an address' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText('Recipient name'), 'Budi');
    await userEvent.type(within(dialog).getByLabelText('Recipient phone'), '0812 3456 7890');
    await userEvent.type(within(dialog).getByLabelText('Area'), 'selong');
    await userEvent.click(await within(dialog).findByRole('button', { name: /^SELONG/ }));
    await userEvent.type(within(dialog).getByLabelText('Street address'), 'Jl. Senopati 10');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

    await vi.waitFor(() =>
      expect(createAddress).toHaveBeenCalledWith({
        recipient: 'Budi',
        phone: '+6281234567890',
        line: 'Jl. Senopati 10',
        destination,
        isDefault: false,
      }),
    );
  });

  it('deletes an address once confirmed', async () => {
    vi.mocked(fetchAddresses).mockResolvedValue([address()]);
    vi.mocked(deleteAddress).mockResolvedValue();
    renderWithProviders(<AddressBook />);

    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(screen.getByText('Delete this address?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await vi.waitFor(() => expect(deleteAddress).toHaveBeenCalledWith('a1'));
  });
});
