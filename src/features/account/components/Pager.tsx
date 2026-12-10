import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

type PagerProps = {
  pathname: '/account/orders' | '/account/library';
  page: number;
  totalPages: number;
};

/** Previous and next links for a list kept in the URL's `page`; nothing for a single page. */
export function Pager({ pathname, page, totalPages }: PagerProps) {
  const t = useTranslations('account.pager');
  if (totalPages <= 1) return null;
  const link = (to: number, label: string) => (
    <Button asChild variant="outline" size="sm">
      <Link href={{ pathname, query: { page: String(to) } }}>{label}</Link>
    </Button>
  );
  return (
    <nav aria-label={t('label')} className="flex items-center justify-between gap-4">
      {page > 1 ? link(page - 1, t('previous')) : <span />}
      <span className="text-sm text-muted-foreground">
        {t('pageOf', { page, total: totalPages })}
      </span>
      {page < totalPages ? link(page + 1, t('next')) : <span />}
    </nav>
  );
}
