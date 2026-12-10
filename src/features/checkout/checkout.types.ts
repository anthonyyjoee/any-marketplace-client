import type { components } from '@/types/api';

type CheckoutRequest = components['schemas']['CheckoutRequest'];

/** Who the order is for, as the API takes it (phone in E.164). */
export type CheckoutContact = CheckoutRequest['contact'];

/** Where the order ships and with which service, as the API takes it. */
export type CheckoutShipping = NonNullable<CheckoutRequest['shipping']>;

/** The shipping the customer chose, with the rate shown for it. */
export type ShippingChoice = {
  shipping: CheckoutShipping;
  /** The place as the search found it, with its label. */
  place: components['schemas']['ShippingDestination'];
  rate: components['schemas']['ShippingRate'];
  /** The saved address it was picked from; absent when typed in. */
  addressId?: string;
};
