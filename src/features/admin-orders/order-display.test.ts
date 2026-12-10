import { describe, expect, it } from 'vitest';

import { addressLines, describeHistory } from './order-display';

const entry = { actor: null, at: '2026-12-10T03:00:00.000Z' };

describe('addressLines', () => {
  it('puts the street, area and city on their own lines', () => {
    expect(
      addressLines({
        line: 'Jl. Senopati 10',
        subdistrict: 'Selong',
        district: 'Kebayoran Baru',
        city: 'Jakarta Selatan',
        province: 'DKI Jakarta',
        postalCode: '12110',
      }),
    ).toEqual(['Jl. Senopati 10', 'Selong, Kebayoran Baru', 'Jakarta Selatan, DKI Jakarta 12110']);
  });
});

describe('describeHistory', () => {
  it('reads a status change and a refund', () => {
    expect(
      describeHistory({
        ...entry,
        action: 'status.update',
        before: { status: 'paid' },
        after: { status: 'processing' },
      }),
    ).toEqual({ kind: 'status', from: 'paid', to: 'processing' });
    expect(
      describeHistory({
        ...entry,
        action: 'refund.create',
        before: { refundable: 100_000 },
        after: { amount: 50_000, method: 'provider' },
      }),
    ).toEqual({ kind: 'refund', amount: 50_000, method: 'provider' });
  });

  it('reads a download reset', () => {
    expect(
      describeHistory({
        ...entry,
        action: 'download.reset',
        before: { itemId: 'item-1', used: 5 },
        after: { itemId: 'item-1', used: 0 },
      }),
    ).toEqual({ kind: 'downloadReset', itemId: 'item-1' });
  });

  it('keeps anything else as its action name', () => {
    expect(
      describeHistory({ ...entry, action: 'status.update', before: null, after: { status: 'x' } }),
    ).toEqual({ kind: 'other', action: 'status.update' });
  });
});
