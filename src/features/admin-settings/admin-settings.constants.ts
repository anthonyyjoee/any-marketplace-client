/** The shipping settings, as the API last returned them. */
export const SHIPPING_SETTINGS_QUERY_KEY = ['admin', 'settings', 'shipping'] as const;

/** The API's limits: couriers offered at once, and the highest flat rate (above it is a typo). */
export const MAX_COURIERS = 10;
export const MAX_FLAT_RATE = 5_000_000;

/** Where a parcel goes, seen from the store's origin; each has its own flat rate. */
export const FLAT_RATE_ZONES = ['sameCity', 'sameProvince', 'elsewhere'] as const;
export type FlatRateZone = (typeof FLAT_RATE_ZONES)[number];

/** The store settings, as the API last returned them. */
export const STORE_SETTINGS_QUERY_KEY = ['admin', 'settings', 'store'] as const;

/** The API's limits for the store profile and email sender. */
export const STORE_NAME_MAX_LENGTH = 100;
export const STORE_ADDRESS_MAX_LENGTH = 300;
export const EMAIL_MAX_LENGTH = 254;
export const SOCIAL_LINK_MAX_LENGTH = 300;

/** The social networks the store can link to, in the order the store lists them. */
export const SOCIAL_NETWORKS = ['instagram', 'tiktok', 'facebook', 'youtube'] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];
/** Characters a sender name can't hold: they would break the email's From header. */
export const SENDER_NAME_FORBIDDEN = /["<>\\\r\n]/;
