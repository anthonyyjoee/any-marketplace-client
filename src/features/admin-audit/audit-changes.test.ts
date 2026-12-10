import { describe, expect, it } from 'vitest';

import { toChanges } from './audit-changes';

describe('toChanges', () => {
  it('pairs each field before and after, known fields first', () => {
    expect(
      toChanges({
        before: { status: 'processing' },
        after: { trackingNo: 'JNE123', status: 'shipped', extra: 1 },
      }),
    ).toEqual([
      { field: 'status', before: 'processing', after: 'shipped' },
      { field: 'trackingNo', after: 'JNE123' },
      { field: 'extra', after: 1 },
    ]);
  });

  it('keeps a null value, which means "none"', () => {
    expect(toChanges({ before: { compareAtPrice: null }, after: null })).toEqual([
      { field: 'compareAtPrice', before: null },
    ]);
  });
});
