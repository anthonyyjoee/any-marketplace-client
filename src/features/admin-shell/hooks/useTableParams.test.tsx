import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useTableParams } from './useTableParams';

const navigation = vi.hoisted(() => ({
  search: '',
  replace: vi.fn(),
}));
vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/products',
  useRouter: () => ({ replace: navigation.replace }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

const SORTS = ['updatedAt:desc', 'name:asc'] as const;

beforeEach(() => {
  navigation.replace.mockReset();
});

describe('useTableParams', () => {
  it('reads the page, an allowed sort and the filters from the URL', () => {
    navigation.search = 'page=2&sort=name:asc&q=kopi';

    const { result } = renderHook(() => useTableParams({ sorts: SORTS }));

    expect(result.current).toMatchObject({ page: 2, sort: 'name:asc' });
    expect(result.current.get('q')).toBe('kopi');
    expect(result.current.get('status')).toBe('');
  });

  it('ignores a sort the list does not allow', () => {
    navigation.search = 'sort=price:desc';

    const { result } = renderHook(() => useTableParams({ sorts: SORTS }));

    expect(result.current.sort).toBeUndefined();
  });

  it('writes changes to the URL without scrolling, back to the first page', () => {
    navigation.search = 'page=2&q=kopi';
    const { result } = renderHook(() => useTableParams({ sorts: SORTS }));

    act(() => result.current.update({ q: 'teh' }));
    act(() => result.current.update({ q: null }));

    expect(navigation.replace).toHaveBeenNthCalledWith(1, '/admin/products?q=teh', {
      scroll: false,
    });
    expect(navigation.replace).toHaveBeenNthCalledWith(2, '/admin/products', { scroll: false });
  });
});
