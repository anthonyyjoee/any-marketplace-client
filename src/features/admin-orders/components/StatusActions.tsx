'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/features/admin-shell';

import { useChangeOrderStatus } from '../hooks/useOrderMutations';
import type { AdminOrder, AdminSetStatus } from '../orders.api';

type StatusActionsProps = { order: AdminOrder };

/** The status changes the API allows for the order now, each asked about first. */
export function StatusActions({ order }: StatusActionsProps) {
  const t = useTranslations('admin.orders.detail.actions');
  const [choice, setChoice] = useState<AdminSetStatus | null>(null);
  const change = useChangeOrderStatus(order.number);

  if (order.nextStatuses.length === 0) return null;
  const close = () => {
    change.reset();
    setChoice(null);
  };

  return (
    <>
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
    </>
  );
}
