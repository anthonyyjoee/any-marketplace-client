import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SEARCH_DEBOUNCE_MS } from '../admin-shell.constants';
import { SearchBox } from './SearchBox';

afterEach(() => {
  vi.useRealTimers();
});

function renderSearch(defaultValue = '') {
  const onSearch = vi.fn();
  render(<SearchBox label="Search products" defaultValue={defaultValue} onSearch={onSearch} />);
  return { onSearch, input: screen.getByRole('searchbox', { name: 'Search products' }) };
}

describe('SearchBox', () => {
  it('searches once the admin stops typing', () => {
    vi.useFakeTimers();
    const { onSearch, input } = renderSearch();

    fireEvent.change(input, { target: { value: 'ko' } });
    fireEvent.change(input, { target: { value: 'kopi ' } });
    act(() => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);
    });
    expect(onSearch).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('kopi');
  });

  it('searches at once on Enter, without searching again after the pause', () => {
    vi.useFakeTimers();
    const { onSearch, input } = renderSearch('kopi');

    fireEvent.change(input, { target: { value: 'teh' } });
    fireEvent.submit(input);
    act(() => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });

    expect(input).toHaveValue('teh');
    expect(onSearch.mock.calls).toEqual([['teh']]);
  });
});
