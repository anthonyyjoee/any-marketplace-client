import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useRowSelection } from './useRowSelection';

describe('useRowSelection', () => {
  it('keeps ticks for one view of the list and drops them when the view changes', () => {
    const { result, rerender } = renderHook(({ scope }) => useRowSelection(scope), {
      initialProps: { scope: 'page=1' },
    });

    act(() => result.current.setSelected(new Set(['a', 'b'])));
    expect(result.current.selected).toEqual(new Set(['a', 'b']));

    rerender({ scope: 'page=2' });
    expect(result.current.selected.size).toBe(0);

    act(() => result.current.setSelected(new Set(['c'])));
    act(() => result.current.clear());
    expect(result.current.selected.size).toBe(0);
  });
});
