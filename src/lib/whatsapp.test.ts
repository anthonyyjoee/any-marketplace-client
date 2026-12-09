import { describe, expect, it } from 'vitest';

import { whatsappUrl } from './whatsapp';

describe('whatsappUrl', () => {
  it('keeps only the digits of the number', () => {
    expect(whatsappUrl('+62 812-3456-789')).toBe('https://wa.me/628123456789');
  });

  it('adds the message as encoded text', () => {
    expect(whatsappUrl('+628123456789', 'Halo, saya mau tanya & pesan')).toBe(
      'https://wa.me/628123456789?text=Halo%2C+saya+mau+tanya+%26+pesan',
    );
  });
});
