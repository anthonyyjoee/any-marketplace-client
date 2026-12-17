import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { StoreProfile } from '@/features/store-profile';
import { whatsappUrl } from '@/lib/whatsapp';

/**
 * A floating button that opens a WhatsApp chat with the store, with a greeting already typed.
 * Not shown when the admin hasn't saved a WhatsApp number.
 */
export function WhatsAppButton({ profile }: { profile: StoreProfile }) {
  const t = useTranslations('store.whatsapp');
  if (!profile.whatsapp) return null;

  return (
    <a
      href={whatsappUrl(profile.whatsapp, t('message', { name: profile.name }))}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-popover transition-opacity duration-fast hover:opacity-90"
    >
      <MessageCircle aria-hidden className="size-5" />
      <span className="sr-only sm:not-sr-only">{t('label')}</span>
    </a>
  );
}
