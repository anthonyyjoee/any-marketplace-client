import { describe, expect, it } from 'vitest';

import r2ImageLoader, { pickImageWidth } from './image-loader';

const BASE = 'https://images.example.com/products/p1/i1';

describe('pickImageWidth', () => {
  it('returns the smallest stored width that covers the request', () => {
    expect([1, 320, 321, 700, 960].map(pickImageWidth)).toEqual([320, 320, 640, 960, 960]);
  });

  it('returns the largest stored width when more is requested', () => {
    expect(pickImageWidth(3840)).toBe(1280);
  });
});

describe('r2ImageLoader', () => {
  it('appends the stored width and extension to an R2 base URL', () => {
    expect(r2ImageLoader({ src: BASE, width: 750, quality: 75 })).toBe(`${BASE}-960.webp`);
  });

  it('serves local files unchanged', () => {
    expect(r2ImageLoader({ src: '/brand/logo.svg', width: 320 })).toBe('/brand/logo.svg');
  });
});
