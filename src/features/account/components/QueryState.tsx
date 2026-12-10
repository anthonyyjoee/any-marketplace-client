'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { errorMessageKey } from '@/lib/api/error-messages';

type QueryStateProps = {
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
};

/** Loading text or the error with a retry, for an account page's data; null once loaded. */
export function QueryState({ isPending, error, onRetry }: QueryStateProps) {
  const t = useTranslations('account');
  const messages = useTranslations();
  if (isPending) {
    return (
      <p role="status" className="py-8 text-muted-foreground">
        {t('loading')}
      </p>
    );
  }
  if (!error) return null;
  return (
    <div className="flex flex-col items-start gap-3">
      <FormAlert>{messages(errorMessageKey(error))}</FormAlert>
      <Button variant="outline" onClick={onRetry}>
        {t('retry')}
      </Button>
    </div>
  );
}
