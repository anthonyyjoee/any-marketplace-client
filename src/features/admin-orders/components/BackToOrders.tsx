import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { ADMIN_ORDERS } from '@/config/admin';
import { cn } from '@/lib/utils';

/** Back to the order list, at the top of an order's page. */
export function BackToOrders() {
  const t = useTranslations('admin.orders.detail');
  return (
    <Link href={ADMIN_ORDERS} className={cn(buttonVariants({ variant: 'link' }), 'w-fit px-0')}>
      <ArrowLeft aria-hidden />
      {t('back')}
    </Link>
  );
}
