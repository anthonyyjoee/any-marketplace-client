'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { ADMIN_PRODUCTS } from '@/config/admin';
import { FormSection } from '@/features/admin-shell';

import type { DashboardStats } from '../dashboard.api';

type LowStockListProps = { lowStock: DashboardStats['lowStock'] };

/** Stock and license keys running low, fewest first, each linking to its product. */
export function LowStockList({ lowStock }: LowStockListProps) {
  const t = useTranslations('admin.dashboard.lowStock');
  const locale = useLocale();
  const more = lowStock.total - lowStock.items.length;
  return (
    <FormSection
      title={t('title')}
      description={t('description', { threshold: lowStock.threshold })}
    >
      {lowStock.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('none')}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border text-sm">
          {lowStock.items.map((item) => (
            <li
              key={`${item.productId}-${item.skus.join()}`}
              className="flex items-center justify-between gap-4 py-2 first:pt-0"
            >
              <div className="flex flex-col gap-1">
                <Link
                  href={`${ADMIN_PRODUCTS}/${item.productId}`}
                  className="rounded-sm font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {item.name[locale]}
                </Link>
                <span className="text-xs text-muted-foreground">{item.skus.join(', ')}</span>
              </div>
              <Badge variant={item.units === 0 ? 'destructive' : 'warning'}>
                {item.units === 0
                  ? t(`out.${item.kind}`)
                  : t(`left.${item.kind}`, { units: item.units })}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      {more > 0 ? (
        <p className="text-sm text-muted-foreground">{t('more', { count: more })}</p>
      ) : null}
    </FormSection>
  );
}
