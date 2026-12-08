import { describe, expect, it } from 'vitest';

import { LICENSE_KEY_MAX_LENGTH, MAX_KEYS_PER_IMPORT } from './admin-products.constants';
import { keyListProblem, parseKeys } from './license-keys';

describe('parseKeys', () => {
  it('takes one key per line, trimmed, without blank lines', () => {
    expect(parseKeys(' AAAA-1111 \r\n\nBBBB-2222\n  \n')).toEqual(['AAAA-1111', 'BBBB-2222']);
  });
});

describe('keyListProblem', () => {
  it('accepts a list the API takes in one import', () => {
    expect(keyListProblem(['AAAA'])).toBeNull();
  });

  it('names what is wrong with the list', () => {
    expect(keyListProblem([])).toBe('none');
    expect(keyListProblem(Array.from({ length: MAX_KEYS_PER_IMPORT + 1 }, String))).toBe('tooMany');
    expect(keyListProblem(['x'.repeat(LICENSE_KEY_MAX_LENGTH + 1)])).toBe('tooLong');
  });
});
