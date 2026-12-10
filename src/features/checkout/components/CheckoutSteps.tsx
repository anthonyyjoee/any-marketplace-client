'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { FormAlert } from '@/components/ui/form-alert';
import type { Cart } from '@/features/cart';
import { formatPhone, formatRupiah } from '@/lib/format';

import type { Profile, SavedAddress } from '../checkout.api';
import { shippingQueryKeys } from '../checkout.constants';
import type { CheckoutStep } from '../checkout.constants';
import { contactDefaults, shippingDefaults } from '../checkout.defaults';
import type { CheckoutContact, ShippingChoice } from '../checkout.types';
import { useRateName } from '../hooks/useRateName';
import { CheckoutSummary } from './CheckoutSummary';
import { ContactForm } from './ContactForm';
import { PlaceOrder } from './PlaceOrder';
import { NEW_ADDRESS } from './SavedAddressPicker';
import { ShippingForm } from './ShippingForm';
import { StepSection } from './StepSection';
import type { StepStatus } from './StepSection';

type CheckoutStepsProps = { cart: Cart; profile: Profile | null; savedAddresses?: SavedAddress[] };

/** The steps in order, each done, current or still to come. */
function statusOf(step: CheckoutStep, current: CheckoutStep, order: CheckoutStep[]): StepStatus {
  const [index, currentIndex] = [order.indexOf(step), order.indexOf(current)];
  if (index === currentIndex) return 'current';
  return index < currentIndex ? 'done' : 'upcoming';
}

/** Contact details, then shipping when the cart has something to ship, then review and pay. */
export function CheckoutSteps({ cart, profile, savedAddresses = [] }: CheckoutStepsProps) {
  const t = useTranslations('checkout');
  const [step, setStep] = useState<CheckoutStep>('contact');
  const [contact, setContact] = useState<CheckoutContact | null>(null);
  const [shipping, setShipping] = useState<ShippingChoice | null>(null);
  const [hasRateChanged, setHasRateChanged] = useState(false);
  const queryClient = useQueryClient();
  const order: CheckoutStep[] = cart.hasPhysical
    ? ['contact', 'shipping', 'review']
    : ['contact', 'review'];
  const status = (of: CheckoutStep) => statusOf(of, step, order);
  // The API sends the default first; a first visit starts on it.
  const defaultAddress = savedAddresses.find((address) => address.isDefault) ?? null;
  const initialAddressId = shipping
    ? (shipping.addressId ?? NEW_ADDRESS)
    : (defaultAddress?.id ?? NEW_ADDRESS);

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="flex flex-col gap-4 lg:col-span-2">
        <StepSection
          id="checkout-contact"
          number={1}
          title={t('steps.contact')}
          status={status('contact')}
          onEdit={() => setStep('contact')}
          summary={
            contact ? (
              <p>
                {contact.name} · {contact.email} · {formatPhone(contact.phone)}
              </p>
            ) : null
          }
        >
          <ContactForm
            defaultValues={contactDefaults(contact, profile)}
            isSignedIn={profile !== null}
            onSubmit={(value) => {
              setContact(value);
              setStep(order[1] ?? 'review');
            }}
          />
        </StepSection>
        {cart.hasPhysical ? (
          <StepSection
            id="checkout-shipping"
            number={2}
            title={t('steps.shipping')}
            status={status('shipping')}
            onEdit={() => setStep('shipping')}
            summary={shipping ? <ShippingSummary choice={shipping} /> : null}
          >
            {hasRateChanged ? <FormAlert>{t('review.shippingChanged')}</FormAlert> : null}
            <ShippingForm
              defaultValues={{
                ...shippingDefaults(shipping, contact, defaultAddress),
                ...(hasRateChanged && { rate: '' }),
              }}
              savedAddresses={savedAddresses}
              initialAddressId={initialAddressId}
              newAddressValues={shippingDefaults(null, contact)}
              weightG={cart.weightG}
              onSubmit={(choice) => {
                setShipping(choice);
                setHasRateChanged(false);
                setStep('review');
              }}
            />
          </StepSection>
        ) : null}
        <StepSection
          id="checkout-review"
          number={order.length}
          title={t('steps.review')}
          status={status('review')}
        >
          {contact ? (
            <PlaceOrder
              contact={contact}
              shipping={shipping}
              total={cart.subtotal + (shipping?.rate.cost ?? 0)}
              onShippingChanged={() => {
                void queryClient.invalidateQueries({ queryKey: shippingQueryKeys.allRates });
                setHasRateChanged(true);
                setStep('shipping');
              }}
            />
          ) : null}
        </StepSection>
      </div>
      <CheckoutSummary cart={cart} shippingCost={shipping?.rate.cost} />
    </div>
  );
}

function ShippingSummary({ choice }: { choice: ShippingChoice }) {
  const { shipping, place, rate } = choice;
  const rateName = useRateName();
  return (
    <div className="flex flex-col gap-1">
      <p>
        {shipping.recipient} · {formatPhone(shipping.phone)}
      </p>
      <p>{shipping.line}</p>
      <p>{place.label}</p>
      <p>
        {rateName(rate)} · {formatRupiah(rate.cost)}
      </p>
    </div>
  );
}
