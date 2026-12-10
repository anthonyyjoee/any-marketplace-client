import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Cart } from '@/features/cart';
import { useCart } from '@/features/cart';
import { renderWithProviders } from '@/test/render';

import {
  fetchProfile,
  fetchSavedAddresses,
  fetchShippingRates,
  searchDestinations,
} from '../checkout.api';
import type { Profile, SavedAddress } from '../checkout.api';
import { checkoutCart, checkoutLine } from '../checkout.fixtures';
import { CheckoutView } from './CheckoutView';

vi.mock('@/features/cart', () => ({ useCart: vi.fn() }));
vi.mock('../checkout.api', () => ({
  fetchProfile: vi.fn(),
  fetchSavedAddresses: vi.fn(),
  searchDestinations: vi.fn(),
  fetchShippingRates: vi.fn(),
}));

type LinkHref = string | { pathname: string; query?: Record<string, string> };
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: LinkHref }) => (
    <a
      href={
        typeof href === 'string'
          ? `/en${href}`
          : `/en${href.pathname}?${new URLSearchParams(href.query).toString()}`
      }
      {...props}
    />
  ),
  getPathname: ({ href }: { href: string }) => `/en${href}`,
}));

const profile: Profile = {
  id: 'u1',
  email: 'siti@example.com',
  name: 'Siti',
  phone: '+6281298765432',
  role: 'customer',
  locale: 'en',
  createdAt: '2026-12-01T00:00:00.000Z',
};

/** useCart as it is once the cart has loaded. */
function cartLoaded(cart: Cart) {
  vi.mocked(useCart).mockReturnValue({
    isPending: false,
    isError: false,
    data: cart,
  } as ReturnType<typeof useCart>);
}

beforeEach(() => {
  cartLoaded(checkoutCart());
  vi.mocked(fetchProfile).mockReset().mockResolvedValue(null);
  vi.mocked(fetchSavedAddresses).mockReset().mockResolvedValue([]);
  vi.mocked(searchDestinations).mockReset().mockResolvedValue([place]);
  vi.mocked(fetchShippingRates)
    .mockReset()
    .mockResolvedValue({
      source: 'live',
      rates: [
        {
          courier: 'jne',
          courierName: 'JNE',
          service: 'REG',
          description: 'Regular',
          cost: 20000,
          etd: '2-3 days',
        },
        {
          courier: 'sicepat',
          courierName: 'SiCepat',
          service: 'BEST',
          description: 'Besok sampai',
          cost: 32000,
          etd: null,
        },
      ],
    });
});

const place = {
  id: 17544,
  label: 'SELONG, KEBAYORAN BARU, JAKARTA SELATAN, DKI JAKARTA, 12110',
  province: 'DKI JAKARTA',
  city: 'JAKARTA SELATAN',
  district: 'KEBAYORAN BARU',
  subdistrict: 'SELONG',
  postalCode: '12110',
};

function savedAddress(overrides: Partial<SavedAddress> = {}): SavedAddress {
  const { id, province, city, district, subdistrict, postalCode } = place;
  const destination = { id, province, city, district, subdistrict, postalCode };
  return {
    id: 'a1',
    recipient: 'Siti',
    phone: '+6281298765432',
    line: 'Jl. Senopati 10',
    destination,
    isDefault: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

async function continueAsSignedIn() {
  vi.mocked(fetchProfile).mockResolvedValue(profile);
  renderWithProviders(<CheckoutView />);
  await userEvent.click(await screen.findByRole('button', { name: 'Continue' }));
}

async function fillContact() {
  await userEvent.type(await screen.findByLabelText('Email'), 'budi@example.com');
  await userEvent.type(screen.getByLabelText('Full name'), 'Budi Santoso');
  await userEvent.type(screen.getByLabelText('Phone number'), '081234567890');
  await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
}

describe('CheckoutView', () => {
  it('takes a guest’s contact details and shows them once done', async () => {
    renderWithProviders(<CheckoutView />);

    expect(await screen.findByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/en/login?next=%2Fen%2Fcheckout',
    );
    await userEvent.type(screen.getByLabelText('Email'), 'budi@example.com');
    await userEvent.type(screen.getByLabelText('Full name'), 'Budi Santoso');
    await userEvent.type(screen.getByLabelText('Phone number'), '081234567890');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(
      await screen.findByText('Budi Santoso · budi@example.com · 0812-3456-7890'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit Contact details' })).toBeInTheDocument();
  });

  it('says what is wrong with the details', async () => {
    renderWithProviders(<CheckoutView />);

    await userEvent.type(await screen.findByLabelText('Email'), 'budi');
    await userEvent.type(screen.getByLabelText('Phone number'), '12');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('This field is required.')).toBeInTheDocument();
    expect(
      screen.getByText('Enter an Indonesian phone number, e.g. 0812-3456-7890.'),
    ).toBeInTheDocument();
  });

  it('fills in a signed-in customer’s details and keeps their email', async () => {
    vi.mocked(fetchProfile).mockResolvedValue(profile);
    renderWithProviders(<CheckoutView />);

    const email = await screen.findByLabelText('Email');
    expect(email).toHaveValue('siti@example.com');
    expect(email).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Full name')).toHaveValue('Siti');
    expect(screen.getByLabelText('Phone number')).toHaveValue('0812-9876-5432');
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
  });

  it('starts shipping on the default saved address', async () => {
    vi.mocked(fetchSavedAddresses).mockResolvedValue([
      savedAddress(),
      savedAddress({ id: 'a2', recipient: 'Kantor', line: 'Jl. Sudirman 1', isDefault: false }),
    ]);
    await continueAsSignedIn();

    expect(await screen.findByRole('radio', { name: /Siti · 0812-9876-5432/ })).toBeChecked();
    expect(screen.getByLabelText('Recipient name')).toHaveValue('Siti');
    expect(screen.getByLabelText('Street address')).toHaveValue('Jl. Senopati 10');
    // The area is picked, so the search offers to change it.
    expect(screen.getByRole('button', { name: 'Change' })).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('radio', { name: /JNE REG/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(fetchShippingRates).toHaveBeenCalledWith(expect.objectContaining({ id: place.id }), 500);
    expect(await screen.findByText('JNE REG · Rp 20.000')).toBeInTheDocument();
  });

  it('switches between saved addresses and typing a new one', async () => {
    vi.mocked(fetchSavedAddresses).mockResolvedValue([
      savedAddress(),
      savedAddress({ id: 'a2', recipient: 'Kantor', line: 'Jl. Sudirman 1', isDefault: false }),
    ]);
    await continueAsSignedIn();

    await userEvent.click(await screen.findByRole('radio', { name: /Kantor/ }));
    expect(screen.getByLabelText('Recipient name')).toHaveValue('Kantor');
    expect(screen.getByLabelText('Street address')).toHaveValue('Jl. Sudirman 1');

    await userEvent.click(screen.getByRole('radio', { name: 'A new address' }));
    expect(screen.getByLabelText('Recipient name')).toHaveValue('Siti');
    expect(screen.getByLabelText('Street address')).toHaveValue('');
    expect(screen.getByLabelText('Area')).toHaveValue('');
  });

  it('asks for no saved addresses from a guest', async () => {
    renderWithProviders(<CheckoutView />);
    await fillContact();

    expect(await screen.findByLabelText('Recipient name')).toBeInTheDocument();
    expect(fetchSavedAddresses).not.toHaveBeenCalled();
    expect(screen.queryByRole('group', { name: 'Ship to' })).not.toBeInTheDocument();
  });

  it('shows the order summary with shipping still to choose', async () => {
    renderWithProviders(<CheckoutView />);

    expect(await screen.findByText('Chosen in the next step')).toBeInTheDocument();
    expect(screen.getByText('2 × Rp 85.000')).toBeInTheDocument();
  });

  it('sends the customer back to the cart when it can’t be checked out', async () => {
    cartLoaded(checkoutCart([checkoutLine({ issue: 'soldOut' })]));
    renderWithProviders(<CheckoutView />);

    expect(
      await screen.findByText('Some items in your cart need your attention first.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to cart' })).toHaveAttribute('href', '/en/cart');
  });

  it('ships to the area found and the service chosen, and adds its cost', async () => {
    renderWithProviders(<CheckoutView />);
    await fillContact();

    expect(await screen.findByLabelText('Recipient name')).toHaveValue('Budi Santoso');
    await userEvent.type(screen.getByLabelText('Area'), 'selong');
    await userEvent.click(await screen.findByRole('button', { name: place.label }));
    await userEvent.type(screen.getByLabelText('Street address'), 'Jl. Senopati 10');
    await userEvent.click(await screen.findByRole('radio', { name: /SiCepat BEST/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(searchDestinations).toHaveBeenCalledWith('selong');
    expect(fetchShippingRates).toHaveBeenCalledWith(place, 500);
    expect(await screen.findByText('SiCepat BEST · Rp 32.000')).toBeInTheDocument();
    expect(screen.getByText('Rp 202.000')).toBeInTheDocument();
  });

  it('asks for the area and a service before going on', async () => {
    renderWithProviders(<CheckoutView />);
    await fillContact();

    await userEvent.click(await screen.findByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Pick your area from the list.')).toBeInTheDocument();
    expect(screen.getByText('Choose a shipping service.')).toBeInTheDocument();
    expect(screen.getAllByText('This field is required.')).toHaveLength(1);
  });

  it('skips shipping for a cart with nothing to ship', async () => {
    cartLoaded(checkoutCart([checkoutLine({ type: 'digital', weightG: null })]));
    renderWithProviders(<CheckoutView />);
    await fillContact();

    expect(await screen.findByRole('region', { name: /Review and pay/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.queryByRole('region', { name: /Shipping/ })).not.toBeInTheDocument();
    expect(screen.getByText('Not needed')).toBeInTheDocument();
  });
});
