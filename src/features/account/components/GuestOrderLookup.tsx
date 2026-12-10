'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { useValidationMessage } from '@/features/checkout';
import { Link, getPathname } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { errorMessageKey } from '@/lib/api/error-messages';

import { lookupOrder } from '../account.api';
import { OrderView } from './OrderView';

/** The API's limits on a lookup. */
const NUMBER_MAX_LENGTH = 60;
const EMAIL_MAX_LENGTH = 254;

const lookupSchema = z.object({
  number: z.string().trim().min(1, 'required').max(NUMBER_MAX_LENGTH, 'tooLong'),
  email: z
    .string()
    .trim()
    .min(1, 'required')
    .max(EMAIL_MAX_LENGTH, 'tooLong')
    .pipe(z.email('email')),
});

type GuestOrderLookupProps = {
  /** From the order email's link, `?number=`. */
  number: string;
};

/** A guest finds their order by its number and email (ACC-3); order emails link here. */
export function GuestOrderLookup({ number }: GuestOrderLookupProps) {
  const t = useTranslations('orderLookup');
  const messages = useTranslations();
  const message = useValidationMessage();
  const locale = useLocale();
  const lookup = useMutation({
    mutationFn: (body: { number: string; email: string }) => lookupOrder(locale, body),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(lookupSchema), defaultValues: { number, email: '' } });

  const submit = handleSubmit((values) => lookup.mutate(values));
  const isNotFound = lookup.error instanceof ApiError && lookup.error.code === 'NOT_FOUND';

  return (
    <div className="flex flex-col gap-8">
      <form
        noValidate
        onSubmit={(event) => void submit(event)}
        className="flex max-w-md flex-col gap-4"
      >
        <p className="text-sm text-muted-foreground">
          {t.rich('intro', {
            link: (chunks) => (
              <Link
                href={{
                  pathname: '/login',
                  query: { next: getPathname({ href: '/account/orders', locale }) },
                }}
                className="text-primary underline underline-offset-4"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
        {lookup.isError ? (
          <FormAlert>
            {isNotFound ? t('notFound') : messages(errorMessageKey(lookup.error))}
          </FormAlert>
        ) : null}
        <FormField
          id="lookup-number"
          label={t('number')}
          hint={t('numberHint')}
          error={message(errors.number)}
          {...register('number')}
        />
        <FormField
          id="lookup-email"
          type="email"
          autoComplete="email"
          label={t('email')}
          error={message(errors.email)}
          {...register('email')}
        />
        <Button type="submit" className="self-start" disabled={lookup.isPending}>
          {lookup.isPending ? t('finding') : t('find')}
        </Button>
      </form>
      {lookup.data ? (
        <OrderView order={lookup.data}>
          {lookup.data.invoiceAvailable ? (
            <p className="text-sm text-muted-foreground">{t('invoiceNote')}</p>
          ) : null}
        </OrderView>
      ) : null}
    </div>
  );
}
