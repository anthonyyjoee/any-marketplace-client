import { describe, expect, it } from 'vitest';

import { productStructuredData } from './product-structured-data';
import { product } from './products.fixtures';

const URL = 'https://store.example.com/en/products/gayo-coffee';

describe('productStructuredData', () => {
  it('gives a price range as an AggregateOffer with full-size images', () => {
    expect(productStructuredData(product(), URL)).toEqual({
      '@type': 'Product',
      name: 'Kopi Gayo',
      description: product().description,
      image: [
        'https://images.example.com/uploads/a-1280.webp',
        'https://images.example.com/uploads/b-1280.webp',
      ],
      url: URL,
      offers: {
        '@type': 'AggregateOffer',
        lowPrice: 85000,
        highPrice: 300000,
        offerCount: 3,
        priceCurrency: 'IDR',
        availability: 'https://schema.org/InStock',
        url: URL,
      },
    });
  });

  it('gives a single price as an Offer, out of stock when sold out', () => {
    const data = productStructuredData(
      product({
        price: 85000,
        priceMax: 85000,
        soldOut: true,
        seo: { title: null, description: 'SEO text' },
      }),
      URL,
    );
    expect(data).toMatchObject({
      description: 'SEO text',
      offers: {
        '@type': 'Offer',
        price: 85000,
        priceCurrency: 'IDR',
        availability: 'https://schema.org/OutOfStock',
      },
    });
  });
});
