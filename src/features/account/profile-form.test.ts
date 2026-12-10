import { describe, expect, it } from 'vitest';

import { profileSchema, toProfileRequest } from './profile-form';

describe('profile form', () => {
  it('sends the phone as +62 and clears what was emptied', () => {
    expect(toProfileRequest({ name: ' Budi ', phone: '0812-3456-7890', locale: 'en' })).toEqual({
      name: 'Budi',
      phone: '+6281234567890',
      locale: 'en',
    });
    expect(toProfileRequest({ name: '', phone: ' ', locale: 'id' })).toEqual({
      name: null,
      phone: null,
      locale: 'id',
    });
  });

  it('refuses a phone number that isn’t Indonesian', () => {
    const result = profileSchema.safeParse({ name: 'Budi', phone: '12', locale: 'id' });

    expect(result.error?.issues[0]?.message).toBe('phone');
  });
});
