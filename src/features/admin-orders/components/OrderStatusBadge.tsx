'use client';

import { useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';

import { Badge } from '@/components/ui/badge';

import type { OrderStatus } from '../admin-orders.constants';

const BADGE_VARIANTS: Record<OrderStatus, ComponentProps<typeof Badge>['variant']> = {
  pending_payment: 'warning',
  paid: 'default',
  processing: 'default',
  shipped: 'secondary',
  delivered: 'success',
  completed: 'success',
  cancelled: 'outline',
  refunded: 'outline',
};

type OrderStatusBadgeProps = { status: OrderStatus };

/** Where an order stands, coloured by whether it needs the admin. */
export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const t = useTranslations('admin.orders.status');
  return <Badge variant={BADGE_VARIANTS[status]}>{t(status)}</Badge>;
}
