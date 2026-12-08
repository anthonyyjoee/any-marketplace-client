import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { ADMIN_PRODUCTS } from '@/config/admin';
import { cn } from '@/lib/utils';

/** Back to the product list, at the top of a product's page. */
export function BackToProducts() {
  const t = useTranslations('admin.products.editor');
  return (
    <Link href={ADMIN_PRODUCTS} className={cn(buttonVariants({ variant: 'link' }), 'w-fit px-0')}>
      <ArrowLeft aria-hidden />
      {t('back')}
    </Link>
  );
}
