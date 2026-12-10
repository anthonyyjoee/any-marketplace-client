import { describe, expect, it } from 'vitest';

import { toIndonesianE164 } from './phone';

describe('toIndonesianE164', () => {
  it('reads the ways Indonesians write a mobile number', () => {
    for (const input of [
      '0812-3456-7890',
      '081234567890',
      '6281234567890',
      '+62 812 3456 7890',
      '812 3456 7890',
      '(0812) 3456.7890',
    ]) {
      expect(toIndonesianE164(input)).toBe('+6281234567890');
    }
  });

  it('refuses what isn’t an Indonesian number', () => {
    for (const input of ['', '0812', '+6581234567', 'abc', '00812345678', '0812345678901234']) {
      expect(toIndonesianE164(input)).toBeNull();
    }
  });
});
