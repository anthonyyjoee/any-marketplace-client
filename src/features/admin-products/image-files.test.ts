import { describe, expect, it } from 'vitest';

import { MAX_IMAGE_BYTES } from './admin-products.constants';
import { imageProblem, movedImageIds } from './image-files';

const file = (type: string, size = 10) => new File([new Uint8Array(size)], 'photo', { type });

describe('imageProblem', () => {
  it('accepts the image types the API converts', () => {
    expect(imageProblem(file('image/jpeg'))).toBeNull();
    expect(imageProblem(file('image/heic'))).toBeNull();
  });

  it('leaves a file without a type to the API', () => {
    expect(imageProblem(file(''))).toBeNull();
  });

  it('refuses other types and files that are too big', () => {
    expect(imageProblem(file('image/svg+xml'))).toBe('wrongType');
    expect(imageProblem(file('image/png', MAX_IMAGE_BYTES + 1))).toBe('tooBig');
  });
});

describe('movedImageIds', () => {
  const ids = ['a', 'b', 'c'];

  it('moves an image to another position', () => {
    expect(movedImageIds(ids, 'c', 0)).toEqual(['c', 'a', 'b']);
    expect(movedImageIds(ids, 'a', 1)).toEqual(['b', 'a', 'c']);
  });

  it('gives nothing when there is nothing to move', () => {
    expect(movedImageIds(ids, 'b', 1)).toBeNull();
    expect(movedImageIds(ids, 'b', 3)).toBeNull();
    expect(movedImageIds(ids, 'x', 0)).toBeNull();
  });
});
