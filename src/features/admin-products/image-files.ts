import { IMAGE_TYPES, MAX_IMAGE_BYTES } from './admin-products.constants';

export type ImageProblem = 'tooBig' | 'wrongType';

/**
 * Why a chosen file can't be a product image, checked before uploading it. Some browsers give
 * HEIC photos no type, so a file without one is left for the API to judge.
 */
export function imageProblem(file: File): ImageProblem | null {
  if (file.size > MAX_IMAGE_BYTES) return 'tooBig';
  const isKnownType = IMAGE_TYPES.some((type) => type === file.type);
  return file.type && !isKnownType ? 'wrongType' : null;
}

/** The ids after moving one to `toIndex`; null when it is already there. */
export function movedImageIds(
  ids: readonly string[],
  id: string,
  toIndex: number,
): string[] | null {
  const from = ids.indexOf(id);
  if (from < 0 || from === toIndex || toIndex < 0 || toIndex >= ids.length) return null;
  const next = ids.filter((item) => item !== id);
  next.splice(toIndex, 0, id);
  return next;
}
