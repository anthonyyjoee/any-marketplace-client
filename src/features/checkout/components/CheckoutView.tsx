'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { useCart } from '@/features/cart';
import { Link } from '@/i18n/navigation';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatPhone } from '@/lib/format';

import type { CheckoutStep } from '../checkout.constants';
import type { CheckoutContact } from '../checkout.types';
import { useProfile } from '../hooks/useProfile';
import type { ContactValues } from '../schemas';
import { CheckoutSummary } from './CheckoutSummary';
import { ContactForm } from './ContactForm';
import { StepSection } from './StepSection';

/** Checkout: contact details, then shipping and payment, beside the order summary. */
export function CheckoutView() {
  const t = useTranslations('checkout');
  const messages = useTranslations();
  const cart = useCart();
  const profile = useProfile();
  const [step, setStep] = useState<CheckoutStep>('contact');
  const [contact, setContact] = useState<CheckoutContact | null>(null);

  if (cart.isPending || profile.isPending) {
    return (
      <p role="status" className="py-section text-center text-muted-foreground">
        {t('loading')}
      </p>
    );
  }
  if (cart.isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{messages(errorMessageKey(cart.error))}</FormAlert>
        <Button variant="outline" onClick={() => void cart.refetch()}>
          {t('retry')}
        </Button>
      </div>
    );
  }
  if (!cart.data.canCheckout) {
    return (
      <div className="flex flex-col items-center gap-4 py-section text-center">
        <p className="text-lg">{cart.data.items.length === 0 ? t('empty') : t('notReady')}</p>
        <Button asChild>
          <Link href="/cart">{t('backToCart')}</Link>
        </Button>
      </div>
    );
  }

  const account = profile.data ?? null;
  const contactDefaults: ContactValues = contact
    ? { ...contact, phone: formatPhone(contact.phone) }
    : {
        email: account?.email ?? '',
        name: account?.name ?? '',
        phone: account?.phone ? formatPhone(account.phone) : '',
      };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="flex flex-col gap-4 lg:col-span-2">
        <StepSection
          id="checkout-contact"
          number={1}
          title={t('steps.contact')}
          status={step === 'contact' ? 'current' : 'done'}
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
            defaultValues={contactDefaults}
            isSignedIn={account !== null}
            onSubmit={(value) => {
              setContact(value);
              setStep(cart.data.hasPhysical ? 'shipping' : 'review');
            }}
          />
        </StepSection>
      </div>
      <CheckoutSummary cart={cart.data} />
    </div>
  );
}
