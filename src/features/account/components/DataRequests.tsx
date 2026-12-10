'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useDownloadMyData } from '../hooks/useAccountData';
import { DeleteAccountDialog } from './DeleteAccountDialog';

/** The customer's rights over their data (UU PDP): download a copy of it, or delete the account. */
export function DataRequests() {
  const t = useTranslations('account.settings.data');
  const messages = useTranslations();
  const download = useDownloadMyData();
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
        <DeleteAccountDialog />
      </div>
      <p className="text-sm text-muted-foreground">{t('note')}</p>
    </section>
  );
}
