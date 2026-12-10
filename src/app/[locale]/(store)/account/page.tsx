import { redirect } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

type AccountPageProps = { params: Promise<{ locale: string }> };

/** The account opens on the orders. */
export default async function AccountPage({ params }: AccountPageProps) {
  const locale = (await params).locale as Locale;
  redirect({ href: '/account/orders', locale });
}
