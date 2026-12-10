'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FormSection } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import { NOTES_MAX_LENGTH } from '../admin-orders.constants';
import { useSaveOrderNotes } from '../hooks/useOrderMutations';
import type { AdminOrder } from '../orders.api';

type OrderNotesProps = { order: AdminOrder };

/** Notes for the store's own eyes, such as a promise made to the customer. */
export function OrderNotes({ order }: OrderNotesProps) {
  const t = useTranslations('admin.orders.detail.notes');
  const messages = useTranslations();
  const [notes, setNotes] = useState(order.notes ?? '');
  const save = useSaveOrderNotes(order.number);
  const changed = notes.trim() !== (order.notes ?? '');

  return (
    <FormSection title={t('title')} description={t('description')}>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(notes.trim());
        }}
      >
        <Label htmlFor="order-notes" className="sr-only">
          {t('title')}
        </Label>
        <Textarea
          id="order-notes"
          rows={4}
          maxLength={NOTES_MAX_LENGTH}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        {save.error ? <FormAlert>{messages(errorMessageKey(save.error))}</FormAlert> : null}
        <div className="flex items-center gap-3">
          <Button type="submit" variant="outline" disabled={!changed || save.isPending}>
            {save.isPending ? t('saving') : t('save')}
          </Button>
          {save.isSuccess && !changed ? (
            <span role="status" className="text-sm text-muted-foreground">
              {t('saved')}
            </span>
          ) : null}
        </div>
      </form>
    </FormSection>
  );
}
