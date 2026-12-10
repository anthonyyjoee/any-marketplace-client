'use client';

import { useState } from 'react';

const NONE: ReadonlySet<string> = new Set();

/**
 * Ticked rows that belong to one view of a list: when `scope` changes (another page, search or
 * filter), the ticks are dropped, so an action never reaches rows the admin can no longer see.
 */
export function useRowSelection(scope: string) {
  const [state, setState] = useState({ scope, selected: NONE });
  const selected = state.scope === scope ? state.selected : NONE;
  return {
    selected,
    setSelected: (next: ReadonlySet<string>) => setState({ scope, selected: next }),
    clear: () => setState({ scope, selected: NONE }),
  };
}
