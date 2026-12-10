import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { brand } from '@/config/brand';

/** An email to the store, written for the customer to send. */
function mailto(subject: string, body: string): string {
  const query = new URLSearchParams({ subject, body }).toString().replaceAll('+', '%20');
  return `mailto:${brand.contact.email}?${query}`;
}

/**
 * The customer's rights over their data (UU PDP): a copy of it, or its deletion. Both are asked
 * for by email from the account's address, so the store can check who is asking.
 */
export function DataRequests({ email }: { email: string | null }) {
  const t = useTranslations('account.settings.data');
  const account = email ?? '';
  return (
    <section aria-labelledby="data-heading" className="flex max-w-xl flex-col gap-3">
      <h2 id="data-heading" className="text-lg">
        {t('title')}
      </h2>
      <p className="text-sm text-muted-foreground">{t('intro')}</p>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <a href={mailto(t('exportSubject'), t('exportBody', { email: account }))}>
            {t('export')}
          </a>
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
