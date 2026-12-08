import { act, renderHook } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import en from '../../../../messages/en.json';
import { useFormErrors } from './useFormErrors';

type Values = { slug: { id: string; en: string } };

function wrapper({ children }: { children: ReactNode }) {
  return (
    <NextIntlClientProvider locale="en" messages={en}>
      {children}
    </NextIntlClientProvider>
  );
}

function renderFormErrors() {
  const setError = vi.fn();
  const { result } = renderHook(
    () => useFormErrors<Values>(setError, ['slug.id', 'slug.en'] as const),
    { wrapper },
  );
  return { setError, result };
}

function slugTaken(path: string) {
  return new ApiError(409, {
    error: { code: 'SLUG_TAKEN', message: 'Taken', details: [{ path, message: 'Taken' }] },
  });
}

describe('useFormErrors', () => {
  it('puts an API error about a form field next to that field', () => {
    const { setError, result } = renderFormErrors();

    act(() => result.current.showApiError(slugTaken('body.slug.en')));

    expect(setError).toHaveBeenCalledWith('slug.en', {
      type: 'api',
      message: en.errors.SLUG_TAKEN,
    });
    expect(result.current.formError).toBeNull();
  });

  it('shows an error about a field the form lacks on the whole form', () => {
    const { setError, result } = renderFormErrors();

    act(() => result.current.showApiError(slugTaken('body.other')));

    expect(setError).not.toHaveBeenCalled();
    expect(result.current.formError).toBe(en.errors.SLUG_TAKEN);
  });

  it('shows other failures on the whole form until cleared', () => {
    const { result } = renderFormErrors();

    act(() => result.current.showApiError(new TypeError('Failed to fetch')));
    expect(result.current.formError).toBe(en.errors.NETWORK_ERROR);

    act(() => result.current.clearFormError());
    expect(result.current.formError).toBeNull();
  });

  it('translates zod keys, filling in the limit, and keeps API messages as they are', () => {
    const { result } = renderFormErrors();
    const { fieldError } = result.current;

    expect(fieldError({ type: 'too_big', message: 'tooLong' }, 60)).toBe(
      'Use at most 60 characters.',
    );
    expect(fieldError({ type: 'api', message: 'Already used' })).toBe('Already used');
    expect(fieldError(undefined)).toBeUndefined();
  });
});
