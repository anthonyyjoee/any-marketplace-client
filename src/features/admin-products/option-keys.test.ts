import { describe, expect, it } from 'vitest';

import { newOptionKey } from './option-keys';

describe('newOptionKey', () => {
  it('makes a key from the Indonesian label', () => {
    expect(newOptionKey('Biji Utuh', new Set(), 'value')).toBe('biji-utuh');
  });

  it('never repeats a key or uses a reserved one', () => {
    expect(newOptionKey('Ukuran', new Set(['ukuran', 'ukuran-2']), 'option')).toBe('ukuran-3');
    expect(newOptionKey('Constructor', new Set(), 'option')).toBe('constructor-2');
  });

  it('falls back when the label has no letters or digits', () => {
    expect(newOptionKey('—', new Set(['value']), 'value')).toBe('value-2');
  });

  it('keeps keys within the API’s length', () => {
    const key = newOptionKey('a'.repeat(60), new Set(), 'value');
    expect(key.length).toBeLessThanOrEqual(37);
  });
});
