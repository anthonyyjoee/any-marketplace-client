import { formatPhone } from '@/lib/format';

import type { Profile, SavedAddress, ShippingDestination } from './checkout.api';
import type { CheckoutContact, ShippingChoice } from './checkout.types';
import { rateKey } from './schemas';
import type { ContactValues, ShippingValues } from './schemas';

/** The contact form as last sent, or filled in from the signed-in customer's profile. */
export function contactDefaults(
  contact: CheckoutContact | null,
  profile: Profile | null,
): ContactValues {
  if (contact) return { ...contact, phone: formatPhone(contact.phone) };
  return {
    email: profile?.email ?? '',
    name: profile?.name ?? '',
    phone: profile?.phone ? formatPhone(profile.phone) : '',
  };
}

/** A saved destination as the area search shows it, with its one-line label. */
export function toShippingDestination(
  destination: SavedAddress['destination'],
): ShippingDestination {
  const { subdistrict, district, city, province, postalCode } = destination;
  const label = [subdistrict, district, city, province, postalCode].filter(Boolean).join(', ');
  return { ...destination, label };
}

/** The shipping form filled in from a saved address; a rate is still to be picked. */
export function savedAddressValues(address: SavedAddress): ShippingValues {
  return {
    recipient: address.recipient,
    phone: formatPhone(address.phone),
    line: address.line,
    destination: toShippingDestination(address.destination),
    rate: '',
  };
}

/**
 * The shipping form as last sent; else the default saved address; else addressed to the contact.
 */
export function shippingDefaults(
  choice: ShippingChoice | null,
  contact: CheckoutContact | null,
  defaultAddress: SavedAddress | null = null,
): ShippingValues {
  if (choice) {
    const { shipping, place, rate } = choice;
    return {
      recipient: shipping.recipient,
      phone: formatPhone(shipping.phone),
      line: shipping.line,
      destination: place,
      rate: rateKey(rate),
    };
  }
  if (defaultAddress) return savedAddressValues(defaultAddress);
  return {
    recipient: contact?.name ?? '',
    phone: contact ? formatPhone(contact.phone) : '',
    line: '',
    destination: null,
    rate: '',
  };
}
