import Image from 'next/image';

import { brand } from '@/config/brand';
import { cn } from '@/lib/utils';

/**
 * The store logo, switching to the dark version in dark mode. Sized by height. The logo is an SVG
 * from public/brand/, so it is served as it is (`unoptimized`) rather than through the R2 loader.
 */
export function BrandLogo({ className }: { className?: string }) {
  const size = { width: 200, height: 40, unoptimized: true };
  return (
    <>
      <Image
        src={brand.assets.logo}
        alt={brand.name}
        {...size}
        priority
        className={cn('w-auto dark:hidden', className)}
      />
      <Image
        src={brand.assets.logoDark}
        alt={brand.name}
        {...size}
        className={cn('hidden w-auto dark:block', className)}
      />
    </>
  );
}
