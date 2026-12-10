import { describe, expect, it } from 'vitest';

import type { Profile } from './checkout.api';
import { contactDefaults, shippingDefaults } from './checkout.defaults';
import type { ShippingChoice } from './checkout.types';

const contact = { email: 'budi@example.com', name: 'Budi', phone: '+6281234567890' };
const place = {
  id: 17544,
  label: 'SELONG, KEBAYORAN BARU, JAKARTA SELATAN, DKI JAKARTA, 12110',
  province: 'DKI JAKARTA',
  city: 'JAKARTA SELATAN',
  district: 'KEBAYORAN BARU',
  subdistrict: 'SELONG',
  postalCode: '12110',
};

describe('contactDefaults', () => {
  it('fills in the profile of a signed-in customer', () => {
    const profile = { email: 'siti@example.com', name: null, phone: '+6281298765432' } as Profile;

    expect(contactDefaults(null, profile)).toEqual({
      email: 'siti@example.com',
      name: '',
      phone: '0812-9876-5432',
    });
  });

  it('keeps what was sent over the profile', () => {
    expect(contactDefaults(contact, null)).toEqual({ ...contact, phone: '0812-3456-7890' });
  });
});

describe('shippingDefaults', () => {
  it('addresses the order to the contact at first', () => {
    expect(shippingDefaults(null, contact)).toEqual({
      recipient: 'Budi',
      phone: '0812-3456-7890',
      line: '',
      destination: null,
      rate: '',
    });
  });

  it('keeps the shipping that was chosen', () => {
    const choice: ShippingChoice = {
      place,
      rate: {
        courier: 'jne',
        courierName: 'JNE',
        service: 'REG',
        description: '',
        cost: 20000,
        etd: null,
      },
      shipping: {
        recipient: 'Siti',
        phone: '+6281298765432',
        line: 'Jl. Senopati 10',
        destination: {
          id: 17544,
          province: 'DKI JAKARTA',
          city: 'JAKARTA SELATAN',
          district: 'KEBAYORAN BARU',
          subdistrict: 'SELONG',
          postalCode: '12110',
        },
        courier: 'jne',
        service: 'REG',
      },
    };

    expect(shippingDefaults(choice, contact)).toMatchObject({
      recipient: 'Siti',
      phone: '0812-9876-5432',
      destination: place,
      rate: 'jne:REG',
    });
  });
});
