import type { ImageLoaderProps } from 'next/image';

/**
 * Widths the server stores for every product image, as WebP (see the API contract).
 * Must match the server's upload pipeline.
 */
export const IMAGE_WIDTHS = [320, 640, 960, 1280] as const;

const LARGEST_WIDTH = Math.max(...IMAGE_WIDTHS);

/** The smallest stored width that is at least as wide as requested. */
export function pickImageWidth(requested: number): number {
  return IMAGE_WIDTHS.find((width) => width >= requested) ?? LARGEST_WIDTH;
}

/**
 * next/image loader for images stored in R2. The API returns each image as a base URL without a
 * size, e.g. https://images.example.com/products/<id>/<imageId>, and the files are stored as
 * `<base>-<width>.webp`. Local files (/brand/logo.svg) are served as they are.
 */
export default function r2ImageLoader({ src, width }: ImageLoaderProps): string {
  if (src.startsWith('/')) return src;
  return `${src}-${pickImageWidth(width)}.webp`;
}
