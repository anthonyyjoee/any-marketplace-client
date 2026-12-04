import { describe, expect, it } from 'vitest';

import { parseGzipKib } from './check-bundle-size';

describe('parseGzipKib', () => {
  it('reads the gzipped size from the wrangler dry-run output', () => {
    expect(parseGzipKib('Total Upload: 4409.93 KiB / gzip: 941.95 KiB')).toBe(941.95);
  });

  it('returns undefined when the output has no size', () => {
    expect(parseGzipKib('something else')).toBeUndefined();
  });
});
