import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import type { Href } from '@/lib/seo';

type PaginationProps = {
  page: number;
  totalPages: number;
  /** The link to another page of the same list. */
  hrefFor: (page: number) => Href;
};

/** Previous and next links with the current position; nothing when everything fits on one page. */
export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  const t = useTranslations('products.pagination');
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={t('label')} className="flex items-center justify-center gap-4">
      {page > 1 ? (
        <Button asChild variant="outline">
          <Link href={hrefFor(page - 1)} rel="prev">
            <ChevronLeft aria-hidden />
            {t('previous')}
          </Link>
        </Button>
      ) : null}
      <p className="text-sm text-muted-foreground" aria-current="page">
        {t('position', { page, total: totalPages })}
      </p>
      {page < totalPages ? (
        <Button asChild variant="outline">
          <Link href={hrefFor(page + 1)} rel="next">
            {t('next')}
            <ChevronRight aria-hidden />
          </Link>
        </Button>
      ) : null}
    </nav>
  );
}
