'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { errorMessageKey } from '@/lib/api/error-messages';

import type { ShippingDestination } from '../checkout.api';
import { DESTINATION_DEBOUNCE_MS, DESTINATION_MIN_QUERY } from '../checkout.constants';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useDestinations } from '../hooks/useShipping';

type DestinationSearchProps = {
  id: string;
  /** The chosen place; only its label is shown. */
  value: Pick<ShippingDestination, 'label'> | null;
  onChange: (destination: ShippingDestination | null) => void;
  error?: string;
  /** Already translated; the customer's "Area" and its hint by default. */
  label?: string;
  hint?: string;
};

/** Finds the customer's area by kelurahan, kecamatan or postal code (CHK-2). */
export function DestinationSearch({
  id,
  value,
  onChange,
  error,
  label,
  hint,
}: DestinationSearchProps) {
  const t = useTranslations('checkout.shipping');
  const messages = useTranslations();
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), DESTINATION_DEBOUNCE_MS);
  const results = useDestinations(q);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const resultsId = useId();

  if (value) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">{label ?? t('destination')}</span>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
          <span>{value.label}</span>
          <Button variant="outline" size="sm" onClick={() => onChange(null)}>
            {t('changeDestination')}
          </Button>
        </div>
      </div>
    );
  }

  const isSearching = q.length >= DESTINATION_MIN_QUERY;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label ?? t('destination')}</Label>
      <Input
        id={id}
        type="search"
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, error && errorId].filter(Boolean).join(' ')}
        aria-controls={resultsId}
      />
      <p id={hintId} className="text-sm text-muted-foreground">
        {hint ?? t('destinationHint')}
      </p>
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div id={resultsId} aria-live="polite">
        {!isSearching ? null : results.isError ? (
          <p className="text-sm text-destructive">{messages(errorMessageKey(results.error))}</p>
        ) : results.isPending ? (
          <p className="text-sm text-muted-foreground">{t('searching')}</p>
        ) : results.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('noDestinations')}</p>
        ) : (
          <ul
            aria-label={t('destinationResults')}
            className="flex flex-col divide-y divide-border rounded-md border border-border"
          >
            {results.data.map((destination) => (
              <li key={destination.id}>
                <button
                  type="button"
                  onClick={() => onChange(destination)}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {destination.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
