'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { PageHeader } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useShippingSettings } from '../hooks/useShippingSettings';
import { ShippingSettingsForm } from './ShippingSettingsForm';

/** The shipping settings page: origin, couriers and flat rates (ADM-6, SHP-1). */
export function ShippingSettings() {
  const t = useTranslations('admin.shippingSettings');
  const common = useTranslations('admin.form');
  const table = useTranslations('admin.table');
  const messages = useTranslations();
  const settings = useShippingSettings();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} description={t('description')} />
      {settings.data ? (
        <ShippingSettingsForm settings={settings.data} />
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
