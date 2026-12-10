import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { fetchShippingRates } from '../checkout.api';
import type { ShippingDestination } from '../checkout.api';
import { RatePicker } from './RatePicker';

vi.mock('../checkout.api', () => ({ fetchShippingRates: vi.fn() }));

const destination: ShippingDestination = {
  id: 17_473,
  label: 'MODONG, TULANGAN, SIDOARJO, JAWA TIMUR, 61273',
  province: 'JAWA TIMUR',
  city: 'SIDOARJO',
  district: 'TULANGAN',
  subdistrict: 'MODONG',
  postalCode: '61273',
};

const jne = {
  courier: 'jne',
  courierName: 'JNE',
  service: 'REG',
  description: 'Layanan Reguler',
  cost: 18_000,
  etd: '2-3 day',
};

function renderPicker() {
  renderWithProviders(
    <RatePicker destination={destination} weightG={500} value="" onChange={() => undefined} />,
  );
}

describe('RatePicker', () => {
  it('names live rates by courier and service', async () => {
    vi.mocked(fetchShippingRates).mockResolvedValue({ source: 'live', rates: [jne] });
    renderPicker();

    expect(await screen.findByRole('radio', { name: /JNE REG/ })).toBeInTheDocument();
    expect(screen.getByText('Arrives in about 2-3 day')).toBeInTheDocument();
  });

  it('names the flat rate instead of showing its code', async () => {
    vi.mocked(fetchShippingRates).mockResolvedValue({
      source: 'flat',
      rates: [
        {
          courier: 'flat',
          courierName: 'Flat rate',
          service: 'FLAT',
          description: 'Flat rate',
          cost: 35_000,
          etd: null,
        },
      ],
    });
    renderPicker();

    const rate = await screen.findByRole('radio', { name: /Flat rate/ });
    expect(rate.closest('label')).toHaveTextContent(/^Flat rateRp\s35\.000$/);
    expect(screen.queryByText(/FLAT/)).not.toBeInTheDocument();
  });
});
