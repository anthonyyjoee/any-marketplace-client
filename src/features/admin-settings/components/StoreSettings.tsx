'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { PageHeader } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useStoreSettings } from '../hooks/useSettings';
import { StoreSettingsForm } from './StoreSettingsForm';

/** The store settings page: profile and email sender (ADM-6). */
export function StoreSettings() {
  const t = useTranslations('admin.storeSettings');
  const common = useTranslations('admin.form');
  const table = useTranslations('admin.table');
  const messages = useTranslations();
  const settings = useStoreSettings();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} description={t('description')} />
      {settings.data ? (
        <StoreSettingsForm settings={settings.data} />
      ) : settings.isError ? (
        <FormAlert className="flex flex-wrap items-center justify-between gap-2">
          {messages(errorMessageKey(settings.error))}
          <Button size="sm" variant="outline" onClick={() => void settings.refetch()}>
            {common('retry')}
          </Button>
        </FormAlert>
      ) : (
        <p role="status" className="text-sm text-muted-foreground">
          {table('loading')}
        </p>
      )}
    </div>
  );
}
