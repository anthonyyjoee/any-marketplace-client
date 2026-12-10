'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { formatDate } from '@/lib/format';

import type { LibraryItem } from '../account.types';
import { useLibrary } from '../hooks/useLibrary';
import { LicenseKey } from './LicenseKey';
import { Pager } from './Pager';
import { QueryState } from './QueryState';

/** The digital items the customer bought: downloads with what's left, and license keys. */
export function DigitalLibrary({ page }: { page: number }) {
  const t = useTranslations('account.library');
  const library = useLibrary(page);

  if (!library.data) {
    return (
      <QueryState
        isPending={library.isPending}
        error={library.error}
        onRetry={() => void library.refetch()}
      />
    );
  }
  const { data, meta } = library.data;
  if (meta.total === 0) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p>{t('empty')}</p>
        <Button asChild>
          <Link href="/products">{t('browse')}</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4" aria-label={t('listLabel')}>
        {data.map((item, index) => (
          <LibraryEntry key={`${item.orderNumber}-${index}`} item={item} />
        ))}
      </ul>
      <Pager pathname="/account/library" page={page} totalPages={meta.totalPages} />
    </div>
  );
}

function LibraryEntry({ item }: { item: LibraryItem }) {
  const t = useTranslations('account.library');
  const locale = useLocale();
  const left = item.downloads ? Math.max(0, item.downloads.max - item.downloads.used) : 0;
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg">{item.name}</h2>
        {item.options.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {item.options.map((option) => `${option.name}: ${option.value}`).join(' · ')}
          </p>
        ) : null}
        <p className="text-sm text-muted-foreground">
          {t('bought', {
            date: formatDate(item.paidAt, locale, { time: false }),
            number: item.orderNumber,
          })}
        </p>
      </div>
      {item.files.length > 0 && item.downloads ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm">{t('downloadsLeft', { left, max: item.downloads.max })}</p>
          <ul className="flex flex-col gap-1">
            {item.files.map((file) => (
              <li key={file.url}>
                {left > 0 ? (
                  <a href={file.url} className="text-sm text-primary underline underline-offset-4">
                    {t('download', { filename: file.filename })}
                  </a>
                ) : (
                  <span className="text-sm text-muted-foreground">{file.filename}</span>
                )}
              </li>
            ))}
          </ul>
          {left === 0 ? (
            <p className="text-sm text-muted-foreground">{t('noDownloadsLeft')}</p>
          ) : null}
        </div>
      ) : null}
      {item.keys.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">{t('keys', { count: item.keys.length })}</p>
          {item.keys.map((key) => (
            <LicenseKey key={key} value={key} />
          ))}
        </div>
      ) : null}
      {item.missingKeys > 0 ? (
        <p className="text-sm text-muted-foreground">
          {t('missingKeys', { count: item.missingKeys })}
        </p>
      ) : null}
    </li>
  );
}
