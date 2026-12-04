import { describe, expect, it } from 'vitest';

import { cn } from './utils';

describe('cn', () => {
  it('drops falsy values when classes are conditional', () => {
    const isActive = false;

    expect(cn('px-4', isActive && 'bg-primary', undefined)).toBe('px-4');
  });

  it('keeps the last class when two Tailwind classes conflict', () => {
    expect(cn('px-4 py-2', 'px-6')).toBe('py-2 px-6');
  });
});
