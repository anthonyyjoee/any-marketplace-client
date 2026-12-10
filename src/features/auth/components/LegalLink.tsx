import type { ReactNode } from 'react';

import { Link } from '@/i18n/navigation';

/** A link to a legal page inside sign-up text; opens in a new tab so the form keeps its input. */
export function LegalLink({
  href,
  children,
}: {
  href: '/terms' | '/privacy';
  children: ReactNode;
}) {
  return (
    <Link href={href} target="_blank" className="text-primary underline underline-offset-4">
      {children}
    </Link>
  );
}
