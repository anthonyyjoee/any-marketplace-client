'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { PageHeader } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useLandingContent } from '../hooks/useLandingContent';
import { LandingContentForm } from './LandingContentForm';

/** The landing page editor: hero, value points, featured products, testimonials and FAQ. */
export function ContentEditor() {
  const t = useTranslations('admin.content');
  const common = useTranslations('admin.form');
  const table = useTranslations('admin.table');
  const messages = useTranslations();
  const content = useLandingContent();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} description={t('description')} />
      {content.data ? (
        <LandingContentForm content={content.data} />
      ) : content.isError ? (
        <FormAlert className="flex flex-wrap items-center justify-between gap-2">
          {messages(errorMessageKey(content.error))}
          <Button size="sm" variant="outline" onClick={() => void content.refetch()}>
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
