import { brand } from '@/config/brand';
import type { components } from '@/types/api';

/** The store's name, contact details and social links, as the admin saved them. */
export type StoreProfile = components['schemas']['Store'];

/** Cache tag the API revalidates when the admin saves the store settings. */
export const STORE_TAG = 'store';

/** The details in brand.ts: shown only while the API can't be reached. */
export const FALLBACK_STORE_PROFILE: StoreProfile = {
  name: brand.name,
  email: brand.contact.email,
  whatsapp: brand.contact.whatsapp,
  address: brand.contact.address,
  social: brand.social,
};

const SOCIAL_NETWORKS = ['instagram', 'tiktok', 'facebook', 'youtube'] as const;

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

/** The social profiles the store has, in a fixed order. */
export function socialLinks(profile: StoreProfile): { network: SocialNetwork; url: string }[] {
  return SOCIAL_NETWORKS.flatMap((network) => {
    const url = profile.social[network];
    return url ? [{ network, url }] : [];
  });
}
