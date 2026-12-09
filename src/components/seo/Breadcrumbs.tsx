import { ChevronRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { breadcrumbList } from '@/lib/structured-data';
import type { BreadcrumbItem } from '@/lib/structured-data';

import { JsonLd } from './JsonLd';

/**
 * The trail from the home page to the current page, shown as links and given to search engines
 * as BreadcrumbList JSON-LD. Pass the pages after home; the last one is the current page.
 */
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const t = useTranslations('store.breadcrumbs');
  const locale = useLocale();
  const trail: BreadcrumbItem[] = [{ name: t('home'), href: '/' }, ...items];

  return (
    <>
      <nav aria-label={t('label')} className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          {trail.map((item, index) => {
            const isCurrent = index === trail.length - 1;
            return (
              <li key={index} className="flex items-center gap-1">
                {index > 0 && <ChevronRight aria-hidden className="size-4" />}
                {isCurrent ? (
                  <span aria-current="page" className="text-foreground">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.href} className="hover:text-foreground">
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbList(trail, locale)} />
    </>
  );
}
