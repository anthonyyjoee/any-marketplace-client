'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import type { Product } from '../products.types';

/** The product's images: a large one and thumbnails to switch it. */
export function ProductGallery({ images }: { images: Product['images'] }) {
  const t = useTranslations('products.gallery');
  const [current, setCurrent] = useState(0);
  const image = images[current];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
        {image && (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            preload
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        )}
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2" aria-label={t('label')}>
          {images.map((thumbnail, index) => (
            <li key={thumbnail.url}>
              <button
                type="button"
                onClick={() => setCurrent(index)}
                aria-pressed={index === current}
                aria-label={t('show', { number: index + 1, total: images.length })}
                className={cn(
                  'relative block aspect-square w-full overflow-hidden rounded-md border-2 transition-colors duration-fast',
                  index === current ? 'border-primary' : 'border-transparent hover:border-border',
                )}
              >
                <Image src={thumbnail.url} alt="" fill sizes="20vw" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
