'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatPhone } from '@/lib/format';

import { MAX_ADDRESSES } from '../account.constants';
import type { Address } from '../account.types';
import { useAddresses, useDeleteAddress, useSetDefaultAddress } from '../hooks/useAddresses';
import { AddressFormDialog } from './AddressFormDialog';
import { QueryState } from './QueryState';

/** The dialog open: a new address, or the one being changed. */
type Editing = { address?: Address } | null;

/** The customer's saved addresses: add, change, delete, and choose the default. */
export function AddressBook() {
  const t = useTranslations('account.addresses');
  const messages = useTranslations();
  const addresses = useAddresses();
  const setDefault = useSetDefaultAddress();
  const remove = useDeleteAddress();
  const [editing, setEditing] = useState<Editing>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!addresses.data) {
    return (
      <QueryState
        isPending={addresses.isPending}
        error={addresses.error}
        onRetry={() => void addresses.refetch()}
      />
    );
  }
  const failed = setDefault.error ?? remove.error;
  const isFull = addresses.data.length >= MAX_ADDRESSES;

  return (
    <div className="flex flex-col gap-4">
      {failed ? <FormAlert>{messages(errorMessageKey(failed))}</FormAlert> : null}
      {addresses.data.length === 0 ? <p>{t('empty')}</p> : null}
      <ul className="grid gap-4 md:grid-cols-2" aria-label={t('listLabel')}>
        {addresses.data.map((address) => (
          <li key={address.id} className="flex flex-col gap-3 rounded-lg border border-border p-4">
            <div className="flex items-start justify-between gap-2 text-sm">
              <address className="flex flex-col not-italic">
                <span className="font-medium">{address.recipient}</span>
                <span>{formatPhone(address.phone)}</span>
                <span>{address.line}</span>
                <span>
                  {[address.destination.district, address.destination.city].join(', ')}{' '}
                  {address.destination.postalCode}
                </span>
              </address>
              {address.isDefault ? <Badge variant="secondary">{t('default')}</Badge> : null}
            </div>
            {deletingId === address.id ? (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span>{t('confirmDelete')}</span>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={remove.isPending}
                  onClick={() =>
                    remove.mutate(address.id, { onSettled: () => setDeletingId(null) })
                  }
                >
                  {t('delete')}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setDeletingId(null)}>
                  {t('cancel')}
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditing({ address })}>
                  {t('edit')}
                </Button>
                {address.isDefault ? null : (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={setDefault.isPending}
                    onClick={() => setDefault.mutate(address.id)}
                  >
                    {t('setDefault')}
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => setDeletingId(address.id)}>
                  {t('delete')}
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-start gap-2">
        <Button disabled={isFull} onClick={() => setEditing({})}>
          {t('add')}
        </Button>
        {isFull ? (
          <p className="text-sm text-muted-foreground">{t('full', { max: MAX_ADDRESSES })}</p>
        ) : null}
      </div>
      {editing ? (
        <AddressFormDialog address={editing.address} onClose={() => setEditing(null)} />
      ) : null}
    </div>
  );
}
