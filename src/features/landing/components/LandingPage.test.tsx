import { render, screen, within } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';

import { brand } from '@/config/brand';

import en from '../../../../messages/en.json';
import { productListItem } from '../../products/products.fixtures';
import type { LandingContent } from '../landing.api';
import { LandingPage } from './LandingPage';

const content: LandingContent = {
  hero: {
    title: 'Fresh coffee from Aceh',
    subtitle: 'Roasted every week',
    cta: { label: 'Shop coffee', href: '/products' },
    image: { url: 'https://images.example.com/uploads/hero', alt: 'Coffee beans' },
  },
  values: [{ title: 'Fast shipping', text: 'Sent within a day' }],
  featuredProductIds: [],
  testimonials: [{ quote: 'Great beans', author: 'Sari', role: 'Jakarta' }],
  faq: [{ question: 'Do you ship abroad?', answer: 'Only within Indonesia.' }],
};

function renderLanding(props: Partial<Parameters<typeof LandingPage>[0]> = {}) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <LandingPage
        content={content}
        featured={[]}
        locale="en"
        fallbackCta="Browse products"
        {...props}
      />
    </NextIntlClientProvider>,
  );
}

describe('LandingPage', () => {
  it('renders the saved sections with the call to action on its localized path', () => {
    renderLanding({ featured: [productListItem()] });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Fresh coffee from Aceh' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shop coffee' })).toHaveAttribute(
      'href',
      '/en/products',
    );
    expect(screen.getByRole('img', { name: 'Coffee beans' })).toBeInTheDocument();
    expect(screen.getByText('Fast shipping')).toBeInTheDocument();
    const featured = screen.getByRole('region', { name: 'Featured products' });
    expect(within(featured).getByRole('link', { name: 'Kopi Gayo' })).toBeInTheDocument();
    expect(screen.getByText('Great beans')).toBeInTheDocument();
    expect(screen.getByText('Do you ship abroad?')).toBeInTheDocument();
  });

  it('gives the FAQ to search engines as FAQPage data', () => {
    const { container } = renderLanding();

    const jsonLd = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')?.innerHTML ?? '{}',
    ) as { '@type': string; mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(jsonLd['@type']).toBe('FAQPage');
    expect(jsonLd.mainEntity[0]).toMatchObject({
      name: 'Do you ship abroad?',
      acceptedAnswer: { text: 'Only within Indonesia.' },
    });
  });

  it('leaves out empty sections', () => {
    renderLanding({ content: { ...content, values: [], testimonials: [], faq: [] } });

    expect(screen.queryByRole('region', { name: 'Featured products' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'What customers say' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Frequently asked questions' }),
    ).not.toBeInTheDocument();
  });

  it('opens an external call to action safely', () => {
    renderLanding({
      content: {
        ...content,
        hero: { ...content.hero, cta: { label: 'Shopee', href: 'https://shopee.co.id/x' } },
      },
    });
    expect(screen.getByRole('link', { name: 'Shopee' })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
  });

  it('falls back to the store name and a link to the products without content', () => {
    renderLanding({ content: null });

    expect(screen.getByRole('heading', { level: 1, name: brand.name })).toBeInTheDocument();
    expect(screen.getByText(brand.tagline.en)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse products' })).toHaveAttribute(
      'href',
      '/en/products',
    );
  });
});
