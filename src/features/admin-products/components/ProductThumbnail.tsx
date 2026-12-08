import { ImageOff } from 'lucide-react';
import Image from 'next/image';

type ProductThumbnailProps = { url: string | null };

/** The product's main image, small. Decorative: the product's name is always next to it. */
export function ProductThumbnail({ url }: ProductThumbnailProps) {
  if (!url) {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <ImageOff aria-hidden className="size-4" />
      </span>
    );
  }
  return (
    <Image
      src={url}
      alt=""
      width={40}
      height={40}
      sizes="40px"
      className="size-10 shrink-0 rounded-md object-cover"
    />
  );
}
