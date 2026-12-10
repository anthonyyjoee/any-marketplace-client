/** The API's limits on checkout fields. */
export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;

/** The signed-in customer's profile, for filling in their details. */
export const PROFILE_QUERY_KEY = ['me'] as const;

/** The steps of checkout, in order; shipping is skipped for a cart with nothing to ship. */
export const CHECKOUT_STEPS = ['contact', 'shipping', 'review'] as const;
export type CheckoutStep = (typeof CHECKOUT_STEPS)[number];

export const LINE_MAX_LENGTH = 300;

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
