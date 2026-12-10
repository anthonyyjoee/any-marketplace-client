import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as api from '../orders.api';
import { PackingSlipView } from './PackingSlipView';

vi.mock('../orders.api');

beforeEach(() => {
  vi.mocked(api.fetchPackingSlip).mockResolvedValue({
    number: 'INV-20261210-0001',
    createdAt: '2026-12-10T03:00:00.000Z',
    shipTo: {
      recipient: 'Budi',
      phone: '+6281234567890',
      line: 'Jl. Senopati 10',
      subdistrict: 'Selong',
      district: 'Kebayoran Baru',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12110',
    },
    courier: 'jne',
    service: 'REG',
    trackingNo: 'JNE0123',
    items: [
      {
        name: { id: 'Kopi Gayo', en: 'Gayo Coffee' },
        options: [{ name: { id: 'Berat', en: 'Weight' }, value: { id: '250 g', en: '250 g' } }],
        sku: 'KOPI-250',
        quantity: 2,
        weightG: 250,
      },
    ],
    totalWeightG: 1250,
    notes: 'Bungkus kado',
  });
});

describe('PackingSlipView', () => {
  it('shows where the parcel goes and what goes in it, and prints', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const user = userEvent.setup();
    renderWithProviders(<PackingSlipView number="INV-20261210-0001" />);

    expect(
      await screen.findByRole('heading', { name: 'Packing slip INV-20261210-0001' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Jakarta Selatan, DKI Jakarta 12110')).toBeInTheDocument();
    expect(screen.getByText('JNE REG')).toBeInTheDocument();
    expect(screen.getByText('JNE0123')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Gayo Coffee.*KOPI-250.*2/ })).toBeInTheDocument();
    expect(screen.getByText('Total weight: 1,250 g')).toBeInTheDocument();
    expect(screen.getByText('Bungkus kado')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the order' })).toHaveAttribute(
      'href',
      '/admin/orders/INV-20261210-0001',
    );

    await user.click(screen.getByRole('button', { name: 'Print' }));
    expect(print).toHaveBeenCalled();
  });
});
