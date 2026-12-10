'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Link, getPathname } from '@/i18n/navigation';

import type { CheckoutContact } from '../checkout.types';
import { useValidationMessage } from '../hooks/useValidationMessage';
import { toIndonesianE164 } from '../phone';
import { contactSchema } from '../schemas';
import type { ContactValues } from '../schemas';

type ContactFormProps = {
  defaultValues: ContactValues;
  /** A signed-in customer's orders go to their account's email, so it can't change here. */
  isSignedIn: boolean;
  onSubmit: (contact: CheckoutContact) => void;
};

/** Who the order is for (CHK-1): email, name and phone. */
export function ContactForm({ defaultValues, isSignedIn, onSubmit }: ContactFormProps) {
  const t = useTranslations('checkout.contact');
  const locale = useLocale();
  const message = useValidationMessage();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(contactSchema), defaultValues });

  const submit = handleSubmit((values) => {
    onSubmit({
      email: values.email,
      name: values.name,
      // The schema only lets through numbers this reads.
      phone: toIndonesianE164(values.phone) ?? values.phone,
    });
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      {isSignedIn ? null : (
        <p className="text-sm text-muted-foreground">
          {t('guestNote')}{' '}
          <Link
            href={{
              pathname: '/login',
              query: { next: getPathname({ href: '/checkout', locale }) },
            }}
            className="text-primary underline underline-offset-4"
          >
            {t('signIn')}
          </Link>
        </p>
      )}
      <FormField
        id="checkout-email"
        type="email"
        autoComplete="email"
        label={t('email')}
        hint={isSignedIn ? t('emailLocked') : t('emailHint')}
        readOnly={isSignedIn}
        error={message(errors.email)}
        {...register('email')}
      />
      <FormField
        id="checkout-name"
        autoComplete="name"
        label={t('name')}
        error={message(errors.name)}
        {...register('name')}
      />
      <FormField
        id="checkout-phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        label={t('phone')}
        hint={t('phoneHint')}
        error={message(errors.phone)}
        {...register('phone')}
      />
      <Button type="submit" className="self-start">
        {t('continue')}
      </Button>
    </form>
  );
}
