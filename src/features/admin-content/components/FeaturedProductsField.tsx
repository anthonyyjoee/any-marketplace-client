'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormSection } from '@/features/admin-shell';

import { MAX_FEATURED_PRODUCTS, SEARCH_DELAY_MS } from '../admin-content.constants';
import type { ContentFormValues } from '../content-form';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useProductNames, useProductSearch } from '../hooks/useLandingContent';
import { ItemCard } from './ItemCard';

/** Products shown on the landing page, in order; found by name or SKU. */
export function FeaturedProductsField() {
  const t = useTranslations('admin.content.featured');
  const list = useTranslations('admin.content.list');
  const { control, setValue } = useFormContext<ContentFormValues>();
  const ids = useWatch({ control, name: 'featuredProductIds' });
  const names = useProductNames(ids);
  const [query, setQuery] = useState('');
  const search = useProductSearch(useDebouncedValue(query.trim(), SEARCH_DELAY_MS));
  const isFull = ids.length >= MAX_FEATURED_PRODUCTS;

  const nameOf = (id: string) =>
    names.data?.find((product) => product.id === id)?.name ??
    (names.isPending ? t('loadingName') : t('unavailable'));
  const change = (next: string[]) =>
    setValue('featuredProductIds', next, { shouldDirty: true, shouldValidate: true });
  const move = (from: number, to: number) => {
    const next = [...ids];
    const [id] = next.splice(from, 1);
    if (id !== undefined) next.splice(to, 0, id);
    change(next);
  };
  const remove = (index: number) => change(ids.filter((_, position) => position !== index));
  const choices = (search.data ?? []).filter((product) => !ids.includes(product.id));

  return (
    <FormSection title={t('title')} description={t('description')}>
      {ids.length === 0 ? <p className="text-sm text-muted-foreground">{t('empty')}</p> : null}
      {ids.map((id, index) => (
        <ItemCard
          key={id}
          title={nameOf(id)}
          index={index}
          count={ids.length}
          onMove={move}
          onRemove={remove}
        >
          {null}
        </ItemCard>
      ))}
      <div className="flex flex-col gap-2">
        <Input
          type="search"
          aria-label={t('search')}
          placeholder={t('search')}
          value={query}
          disabled={isFull}
          onChange={(event) => setQuery(event.target.value)}
          className="md:max-w-sm"
        />
        <span className="text-sm text-muted-foreground">
          {list('count', { count: ids.length, max: MAX_FEATURED_PRODUCTS })}
        </span>
        {query.trim() !== '' && search.data ? (
          choices.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('noResults')}</p>
          ) : (
            <ul aria-label={t('results')} className="flex flex-col gap-1">
              {choices.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                >
                  {product.name}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isFull}
                    aria-label={t('add', { name: product.name })}
                    onClick={() => change([...ids, product.id])}
                  >
                    <Plus aria-hidden />
                    {t('addShort')}
                  </Button>
                </li>
              ))}
            </ul>
          )
        ) : null}
      </div>
    </FormSection>
  );
}
