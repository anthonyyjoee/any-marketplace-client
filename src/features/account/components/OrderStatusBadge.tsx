import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';

import type { OrderStatus } from '../account.types';

const VARIANTS: Record<
  OrderStatus,
  'default' | 'secondary' | 'success' | 'warning' | 'destructive'
> = {
  pending_payment: 'warning',
  paid: 'default',
  processing: 'default',
  shipped: 'default',
  delivered: 'success',
  completed: 'success',
  cancelled: 'secondary',
  refunded: 'secondary',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const t = useTranslations('account.status');
  return <Badge variant={VARIANTS[status]}>{t(status)}</Badge>;
}
