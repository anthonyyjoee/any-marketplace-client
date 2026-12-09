import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { LegalPage, legalLocale, legalMetadata } from '@/features/legal';
import type { LegalRouteProps } from '@/features/legal';

export async function generateMetadata({ params }: LegalRouteProps): Promise<Metadata> {
  return legalMetadata('refund', await legalLocale(params));
}

export default async function RefundPolicyPage({ params }: LegalRouteProps) {
  const locale = await legalLocale(params);
  setRequestLocale(locale);
  return <LegalPage page="refund" locale={locale} />;
}
