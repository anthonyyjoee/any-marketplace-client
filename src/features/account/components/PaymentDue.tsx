'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';

/** How often the time left is recounted. */
const TICK_MS = 15_000;
const MINUTE_MS = 60_000;

type PaymentDueProps = { checkoutUrl: string; expiresAt: string | null };

/** The current time, recounted every few seconds while the page is open. */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/**
 * An unpaid order's way back to its payment page, with the time left to pay. Once that runs out
 * the page is gone, so the button goes too: the order is about to be cancelled.
 */
export function PaymentDue({ checkoutUrl, expiresAt }: PaymentDueProps) {
  const t = useTranslations('account.order');
  const locale = useLocale();
  const now = useNow();
  const msLeft = expiresAt ? Date.parse(expiresAt) - now : null;

  if (msLeft !== null && msLeft <= 0) {
    return (
      <div className="rounded-lg border border-border p-4">
        <p className="text-sm">{t('payExpired')}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-2 rounded-lg border border-border p-4">
      <p className="text-sm">
        {expiresAt && msLeft !== null
          ? t('payWithin', {
              minutes: Math.max(1, Math.ceil(msLeft / MINUTE_MS)),
              time: formatDate(expiresAt, locale),
            })
          : t('unpaid')}
      </p>
      <Button asChild>
        <a href={checkoutUrl}>{t('pay')}</a>
      </Button>
    </div>
  );
}
