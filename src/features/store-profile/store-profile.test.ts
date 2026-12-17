import { describe, expect, it } from 'vitest';

import { FALLBACK_STORE_PROFILE, socialLinks } from './store-profile';

describe('socialLinks', () => {
  it('lists only the networks with a profile, in a fixed order', () => {
    const social = {
      instagram: 'https://instagram.com/toko',
      tiktok: null,
      facebook: null,
      youtube: 'https://youtube.com/@toko',
    };

    expect(socialLinks({ ...FALLBACK_STORE_PROFILE, social })).toEqual([
      { network: 'instagram', url: 'https://instagram.com/toko' },
      { network: 'youtube', url: 'https://youtube.com/@toko' },
    ]);
  });
});
