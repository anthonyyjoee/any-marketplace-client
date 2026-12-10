'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { brand } from '@/config/brand';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useDownloadMyData } from '../hooks/useAccountData';

/** An email to the store, written for the customer to send. */
function mailto(subject: string, body: string): string {
  const query = new URLSearchParams({ subject, body }).toString().replaceAll('+', '%20');
  return `mailto:${brand.contact.email}?${query}`;
}

/**
 * The customer's rights over their data (UU PDP): a copy of it, downloaded here, or its deletion,
 * asked for by email from the account's address so the store can check who is asking.
 */
export function DataRequests({ email }: { email: string | null }) {
  const t = useTranslations('account.settings.data');
  const messages = useTranslations();
  const download = useDownloadMyData();
  const account = email ?? '';
  return (
    <section aria-labelledby="data-heading" className="flex max-w-xl flex-col gap-3">
      <h2 id="data-heading" className="text-lg">
        {t('title')}
      </h2>
      <p className="text-sm text-muted-foreground">{t('intro')}</p>
      {download.error ? <FormAlert>{messages(errorMessageKey(download.error))}</FormAlert> : null}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={download.isPending} onClick={() => download.mutate()}>
          {download.isPending ? t('exporting') : t('export')}
        </Button>
        <Button asChild variant="outline">
          <a href={mailto(t('deleteSubject'), t('deleteBody', { email: account }))}>
            {t('delete')}
          </a>
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">{t('note')}</p>
    </section>
  );
}
