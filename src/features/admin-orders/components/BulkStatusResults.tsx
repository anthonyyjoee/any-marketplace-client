'use client';

import { useTranslations } from 'next-intl';

import { FormAlert } from '@/components/ui/form-alert';

import type { StatusChangeResult } from '../orders.api';

type BulkStatusResultsProps = { results: readonly StatusChangeResult[] };

/** After moving many orders: how many moved, and each one that didn't, with why. */
export function BulkStatusResults({ results }: BulkStatusResultsProps) {
  const t = useTranslations('admin.orders.bulkStatus');
  const changed = results.filter(({ result }) => result === 'changed').length;
  const failed = results.filter(({ result }) => result !== 'changed');
  return (
    <div className="flex flex-col gap-2">
      <FormAlert variant="success">{t('done', { count: changed })}</FormAlert>
      {failed.length > 0 ? (
        // FormAlert is a paragraph, which can't hold the list.
        <div
          role="alert"
          className="rounded-md border border-destructive bg-background px-3 py-2 text-sm text-destructive"
        >
          <p>{t('failed', { count: failed.length })}</p>
          <ul className="mt-1 list-disc ps-5">
            {failed.map(({ number, result }) => (
              <li key={number}>
                {t(`reasons.${result === 'not_found' ? 'notFound' : 'invalidTransition'}`, {
                  number,
                })}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
