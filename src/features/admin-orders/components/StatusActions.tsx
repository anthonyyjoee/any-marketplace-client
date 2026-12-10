'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/features/admin-shell';

import { useCancelOrder, useChangeOrderStatus } from '../hooks/useOrderMutations';
import type { AdminOrder, AdminSetStatus } from '../orders.api';
import { ShipOrderDialog } from './ShipOrderDialog';

type StatusActionsProps = { order: AdminOrder };

/** What the API allows for the order now: shipping it, and status changes asked about first. */
export function StatusActions({ order }: StatusActionsProps) {
  const t = useTranslations('admin.orders.detail.actions');
  const [choice, setChoice] = useState<AdminSetStatus | null>(null);
  const [isShipping, setIsShipping] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const change = useChangeOrderStatus(order.number);
  const cancel = useCancelOrder(order.number);

  if (order.nextStatuses.length === 0 && !order.canShip && !order.canCancel) return null;
  const close = () => {
    change.reset();
    setChoice(null);
  };
  const closeCancel = () => {
    cancel.reset();
    setIsCancelling(false);
  };

  return (
    <>
      {order.canShip ? <Button onClick={() => setIsShipping(true)}>{t('ship')}</Button> : null}
      {isShipping ? <ShipOrderDialog order={order} onClose={() => setIsShipping(false)} /> : null}
      {order.nextStatuses.map((status) => (
        <Button key={status} variant="outline" onClick={() => setChoice(status)}>
          {t(`to.${status}`)}
        </Button>
      ))}
      {choice ? (
        <ConfirmDialog
          title={t(`to.${choice}`)}
          description={t(`confirm.${choice}`, { number: order.number })}
          confirmLabel={t(`to.${choice}`)}
          pendingLabel={t('saving')}
          confirmVariant="default"
          isPending={change.isPending}
          error={change.error}
          onConfirm={() => change.mutate(choice, { onSuccess: close })}
          onClose={close}
        />
      ) : null}
      {order.canCancel ? (
        <Button variant="outline" onClick={() => setIsCancelling(true)}>
          {t('cancel')}
        </Button>
      ) : null}
      {isCancelling ? (
        <ConfirmDialog
          title={t('cancelDialog.title')}
          description={t('cancelDialog.description', { number: order.number })}
          confirmLabel={t('cancelDialog.confirm')}
          pendingLabel={t('saving')}
          isPending={cancel.isPending}
          error={cancel.error}
          onConfirm={() => cancel.mutate(undefined, { onSuccess: closeCancel })}
          onClose={closeCancel}
        />
      ) : null}
    </>
  );
}
