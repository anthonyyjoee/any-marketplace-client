/** The API's limits on checkout fields. */
export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;

/** The signed-in customer's profile, for filling in their details. */
export const PROFILE_QUERY_KEY = ['me'] as const;

/** The steps of checkout, in order; shipping is skipped for a cart with nothing to ship. */
export const CHECKOUT_STEPS = ['contact', 'shipping', 'review'] as const;
export type CheckoutStep = (typeof CHECKOUT_STEPS)[number];
