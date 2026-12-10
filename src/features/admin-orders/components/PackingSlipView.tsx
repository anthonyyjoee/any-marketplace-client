'use client';

import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { Button, buttonVariants } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ADMIN_ORDERS } from '@/config/admin';
import { brand } from '@/config/brand';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatDate, formatPhone } from '@/lib/format';
import { cn } from '@/lib/utils';

import { FLAT_RATE_COURIER } from '../admin-orders.constants';
import { usePackingSlip } from '../hooks/useOrder';
import { addressLines } from '../order-display';

type PackingSlipViewProps = { number: string };

/** A packing slip to print and put in the parcel: where it goes, and what goes in it. */
export function PackingSlipView({ number }: PackingSlipViewProps) {
  const t = useTranslations('admin.orders.packingSlip');
  const locale = useLocale();
  const messages = useTranslations();
  const { data: slip, error } = usePackingSlip(number);
  const back = (
    <Link
      href={`${ADMIN_ORDERS}/${number}`}
      className={cn(buttonVariants({ variant: 'link' }), 'w-fit px-0')}
    >
      <ArrowLeft aria-hidden />
      {t('back')}
    </Link>
  );

  if (!slip) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        {error ? (
          <FormAlert>{messages(errorMessageKey(error))}</FormAlert>
        ) : (
          <p className="text-muted-foreground">{t('loading')}</p>
        )}
      </div>
    );
  }

  const courier =
    slip.courier === FLAT_RATE_COURIER
      ? t('flatRate')
      : [slip.courier?.toUpperCase(), slip.service].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 print:hidden">
        {back}
        <Button onClick={() => window.print()}>
          <Printer aria-hidden />
          {t('print')}
        </Button>
      </div>
      <article className="flex max-w-3xl flex-col gap-6 rounded-lg border border-border p-6 print:max-w-none print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
          <div className="flex flex-col gap-1">
            <span className="font-heading text-xl font-semibold">{brand.name}</span>
            <h1 className="text-lg font-semibold">{t('title', { number: slip.number })}</h1>
            <span className="text-sm text-muted-foreground">
              {t('placed', { date: formatDate(slip.createdAt, locale, { time: false }) })}
            </span>
          </div>
          <dl className="flex flex-col gap-1 text-sm">
            <dt className="text-muted-foreground">{t('courier')}</dt>
            <dd className="font-medium">{courier || '—'}</dd>
            {slip.trackingNo ? (
              <>
                <dt className="text-muted-foreground">{t('trackingNo')}</dt>
                <dd className="font-medium">{slip.trackingNo}</dd>
              </>
            ) : null}
          </dl>
        </header>
        <section className="flex flex-col gap-1">
          <h2 className="text-sm text-muted-foreground">{t('shipTo')}</h2>
          <p className="text-lg font-semibold">{slip.shipTo.recipient}</p>
          <p>{formatPhone(slip.shipTo.phone)}</p>
          {addressLines(slip.shipTo).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
        <table className="w-full text-sm">
          <caption className="sr-only">{t('items')}</caption>
          <thead className="border-b border-border text-start text-muted-foreground">
            <tr>
              <th className="py-2 text-start font-normal">{t('item')}</th>
              <th className="py-2 text-start font-normal">{t('sku')}</th>
              <th className="py-2 text-end font-normal">{t('quantity')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {slip.items.map((item) => (
              <tr key={item.sku}>
                <td className="py-2">
                  {item.name[locale]}
                  {item.options.length > 0 ? (
                    <span className="block text-muted-foreground">
                      {item.options
                        .map((option) => `${option.name[locale]}: ${option.value[locale]}`)
                        .join(' · ')}
                    </span>
                  ) : null}
                </td>
                <td className="py-2">{item.sku}</td>
                <td className="py-2 text-end font-semibold">{item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm">{t('totalWeight', { grams: slip.totalWeightG })}</p>
        {slip.notes ? (
          <section className="flex flex-col gap-1 rounded-md border border-border p-3">
            <h2 className="text-sm text-muted-foreground">{t('notes')}</h2>
            <p className="whitespace-pre-line">{slip.notes}</p>
          </section>
        ) : null}
      </article>
    </div>
  );
}
