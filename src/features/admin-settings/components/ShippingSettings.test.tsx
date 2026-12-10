import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import { fetchShippingSettings, saveShippingSettings } from '../settings.api';
import { shippingSettings, sidoarjo } from '../settings.fixtures';
import { ShippingSettings } from './ShippingSettings';

const searchDestinations = vi.hoisted(() => vi.fn());

vi.mock('../settings.api', () => ({
  fetchShippingSettings: vi.fn(),
  saveShippingSettings: vi.fn(),
}));
vi.mock('@/features/checkout/checkout.api', () => ({ searchDestinations }));

beforeEach(() => {
  vi.mocked(fetchShippingSettings).mockReset().mockResolvedValue(shippingSettings());
  vi.mocked(saveShippingSettings).mockReset();
  searchDestinations.mockReset().mockResolvedValue([sidoarjo]);
});

describe('ShippingSettings', () => {
  it('shows the current settings and that checkout charges the flat rate without an origin', async () => {
    renderWithProviders(<ShippingSettings />);

    expect(
      await screen.findByText('No origin yet. Until you set one, checkout charges the flat rate.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'JNE' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'AnterAja' })).not.toBeChecked();
    expect(screen.getByRole('textbox', { name: 'Elsewhere in Indonesia' })).toHaveValue('35000');
  });

  it('saves a searched origin, the couriers in the provider’s order and the flat rates', async () => {
    const user = userEvent.setup();
    vi.mocked(saveShippingSettings).mockImplementation((input) =>
      Promise.resolve({ ...shippingSettings(), ...input }),
    );
    renderWithProviders(<ShippingSettings />);

    await user.type(await screen.findByRole('searchbox', { name: 'Origin' }), '61273');
    await user.click(await screen.findByRole('button', { name: sidoarjo.label }));
    await user.click(screen.getByRole('checkbox', { name: 'JNE' }));
    await user.click(screen.getByRole('checkbox', { name: 'AnterAja' }));
    const sameCity = screen.getByRole('textbox', { name: 'Same city' });
    await user.clear(sameCity);
    await user.type(sameCity, '12.000');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Saved.')).toBeInTheDocument();
    expect(saveShippingSettings).toHaveBeenCalledWith({
      origin: { id: sidoarjo.id, label: sidoarjo.label, province: 'JAWA TIMUR', city: 'SIDOARJO' },
      couriers: ['jnt', 'sicepat', 'anteraja'],
      flatRates: { sameCity: 12_000, sameProvince: 20_000, elsewhere: 35_000 },
    });
    expect(screen.getByText(sidoarjo.label)).toBeInTheDocument();
    expect(screen.queryByText(/No origin yet/)).not.toBeInTheDocument();
  });

  it('needs a courier and whole flat rates before saving', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShippingSettings />);

    for (const name of ['JNE', 'J&T Express', 'SiCepat']) {
      await user.click(await screen.findByRole('checkbox', { name }));
    }
    await user.clear(screen.getByRole('textbox', { name: 'Same province' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Choose at least one.')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Same province' })).toHaveAccessibleDescription(
      /This field is required\./,
    );
    expect(saveShippingSettings).not.toHaveBeenCalled();
  });

  it('shows why the settings could not load, with a retry', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchShippingSettings).mockRejectedValueOnce(
      new ApiError(403, { error: { code: 'FORBIDDEN', message: 'Admins only' } }),
    );
    renderWithProviders(<ShippingSettings />);

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'JNE' })).toBeChecked());
  });
});
