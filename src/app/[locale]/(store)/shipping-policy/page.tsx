import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { LegalPage, legalLocale, legalMetadata } from '@/features/legal';
import type { LegalRouteProps } from '@/features/legal';

export async function generateMetadata({ params }: LegalRouteProps): Promise<Metadata> {
  return legalMetadata('shipping', await legalLocale(params));
}

export default async function ShippingPolicyPage({ params }: LegalRouteProps) {
  const locale = await legalLocale(params);
  setRequestLocale(locale);
  return <LegalPage page="shipping" locale={locale} />;
}
