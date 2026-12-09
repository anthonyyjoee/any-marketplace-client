// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { safeEqual } from './safe-equal';

describe('safeEqual', () => {
  it('tells equal strings from different ones of any length', async () => {
    await expect(safeEqual('Bearer abc', 'Bearer abc')).resolves.toBe(true);
    await expect(safeEqual('Bearer abd', 'Bearer abc')).resolves.toBe(false);
    await expect(safeEqual('', 'Bearer abc')).resolves.toBe(false);
  });
});
