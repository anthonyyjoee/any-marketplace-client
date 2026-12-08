'use client';

import { useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';

import { Badge } from '@/components/ui/badge';

import type { ProductStatus } from '../admin-products.constants';

const BADGE_VARIANTS: Record<ProductStatus, ComponentProps<typeof Badge>['variant']> = {
  draft: 'secondary',
  active: 'success',
  archived: 'outline',
};

type ProductStatusBadgeProps = { status: ProductStatus };

/** Draft, active or archived: whether shoppers can see the product. */
export function ProductStatusBadge({ status }: ProductStatusBadgeProps) {
  const t = useTranslations('admin.products.status');
  return <Badge variant={BADGE_VARIANTS[status]}>{t(status)}</Badge>;
}
