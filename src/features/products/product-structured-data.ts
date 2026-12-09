import r2ImageLoader from '@/lib/image-loader';
import type { StructuredData } from '@/lib/structured-data';

import type { Product } from './products.types';

const SCHEMA = 'https://schema.org/';

/** The URL of an image from the API at its largest stored width. */
export function largestImageUrl(url: string): string {
  return r2ImageLoader({ src: url, width: 1280 });
}

/**
 * Product structured data with its offer: one Offer when there is one price, otherwise an
 * AggregateOffer over the variants on sale. Sold out products are OutOfStock.
 */
export function productStructuredData(product: Product, url: string): StructuredData {
  const availability = `${SCHEMA}${product.soldOut ? 'OutOfStock' : 'InStock'}`;
  const offers =
    product.price === product.priceMax
      ? { '@type': 'Offer', price: product.price, priceCurrency: 'IDR', availability, url }
      : {
          '@type': 'AggregateOffer',
          lowPrice: product.price,
          highPrice: product.priceMax,
          offerCount: product.variants.length,
          priceCurrency: 'IDR',
          availability,
          url,
        };
  return {
    '@type': 'Product',
    name: product.name,
    description: product.seo.description ?? product.description,
    image: product.images.map((image) => largestImageUrl(image.url)),
    url,
    offers,
  };
}
