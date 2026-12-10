'use client';

import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { formatPhone } from '@/lib/format';

import type { SavedAddress } from '../checkout.api';
import { toShippingDestination } from '../checkout.defaults';

/** The choice that means "type an address below". */
export const NEW_ADDRESS = 'new';

type SavedAddressPickerProps = {
  addresses: SavedAddress[];
  /** A saved address's id, or NEW_ADDRESS. */
  value: string;
  onChange: (value: string) => void;
};

const optionClass =
  'flex cursor-pointer items-start gap-3 rounded-md border p-3 text-sm transition-colors duration-fast hover:bg-muted has-checked:border-primary has-checked:bg-muted';

/** The customer's address book as choices, plus typing a new address. */
export function SavedAddressPicker({ addresses, value, onChange }: SavedAddressPickerProps) {
  const t = useTranslations('checkout.shipping');
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{t('savedAddresses')}</legend>
      {addresses.map((address) => (
        <label key={address.id} className={optionClass}>
          <input
            type="radio"
            name="saved-address"
            value={address.id}
            checked={value === address.id}
            onChange={() => onChange(address.id)}
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />
          <span className="flex flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-2 font-medium">
              {address.recipient} · {formatPhone(address.phone)}
              {address.isDefault ? <Badge variant="secondary">{t('defaultAddress')}</Badge> : null}
            </span>
            <span className="text-muted-foreground">{address.line}</span>
            <span className="text-muted-foreground">
              {toShippingDestination(address.destination).label}
            </span>
          </span>
        </label>
      ))}
      <label className={optionClass}>
        <input
          type="radio"
          name="saved-address"
          value={NEW_ADDRESS}
          checked={value === NEW_ADDRESS}
          onChange={() => onChange(NEW_ADDRESS)}
          className="mt-0.5 size-4 shrink-0 accent-primary"
        />
        <span className="font-medium">{t('newAddress')}</span>
      </label>
    </fieldset>
  );
}
