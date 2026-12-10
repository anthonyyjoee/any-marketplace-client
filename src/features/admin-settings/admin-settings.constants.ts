/** The shipping settings, as the API last returned them. */
export const SHIPPING_SETTINGS_QUERY_KEY = ['admin', 'settings', 'shipping'] as const;

/** The API's limits: couriers offered at once, and the highest flat rate (above it is a typo). */
export const MAX_COURIERS = 10;
export const MAX_FLAT_RATE = 5_000_000;

/** Where a parcel goes, seen from the store's origin; each has its own flat rate. */
export const FLAT_RATE_ZONES = ['sameCity', 'sameProvince', 'elsewhere'] as const;
export type FlatRateZone = (typeof FLAT_RATE_ZONES)[number];
