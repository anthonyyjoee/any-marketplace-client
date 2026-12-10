import { formatPhone } from '@/lib/format';

import type { Profile } from './checkout.api';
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

/** The shipping form as last sent, or addressed to the contact by default. */
export function shippingDefaults(
  choice: ShippingChoice | null,
  contact: CheckoutContact | null,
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
  return {
    recipient: contact?.name ?? '',
    phone: contact ? formatPhone(contact.phone) : '',
    line: '',
    destination: null,
    rate: '',
  };
}
