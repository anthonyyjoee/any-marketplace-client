/** The API's limits on checkout fields. */
export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;

/** The signed-in customer's profile, for filling in their details. */
export const PROFILE_QUERY_KEY = ['me'] as const;

/** The address book; the account's address pages share this cache. */
export const SAVED_ADDRESSES_QUERY_KEY = ['addresses'] as const;

/** The steps of checkout, in order; shipping is skipped for a cart with nothing to ship. */
export const CHECKOUT_STEPS = ['contact', 'shipping', 'review'] as const;
export type CheckoutStep = (typeof CHECKOUT_STEPS)[number];

export const LINE_MAX_LENGTH = 300;

/** The courier code of the store's flat rate, charged when live courier prices are unavailable. */
export const FLAT_RATE_COURIER = 'flat';

/** The search needs this many characters (the API's minimum too). */
export const DESTINATION_MIN_QUERY = 3;
/** Wait for a pause in typing before searching: every search spends the courier API's quota. */
export const DESTINATION_DEBOUNCE_MS = 400;

export const shippingQueryKeys = {
  /** Every quote, for when the API says a price changed. */
  allRates: ['shipping', 'rates'] as const,
  destinations: (q: string) => ['shipping', 'destinations', q] as const,
  rates: (destinationId: number, weightG: number) =>
    ['shipping', 'rates', destinationId, weightG] as const,
};

export const orderStatusQueryKey = (token: string) => ['order-status', token] as const;

/** How often the return page asks whether the payment arrived: often at first, then less. */
export const STATUS_POLL_FAST_MS = 3_000;
export const STATUS_POLL_SLOW_MS = 15_000;
/** After this long, a payment that hasn't arrived is checked at the slow pace. */
export const STATUS_POLL_FAST_FOR_MS = 2 * 60_000;
