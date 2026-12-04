import { RootDocument } from '@/components/layout/RootDocument';
import { routing } from '@/i18n/routing';

/** 404 for URLs outside any locale. Localized 404s come from [locale]/not-found.tsx. */
export default function GlobalNotFound() {
  return (
    <RootDocument lang={routing.defaultLocale}>
      <main className="mx-auto flex min-h-screen max-w-page flex-col items-center justify-center gap-2 px-4 text-center">
        <h1 className="text-4xl">404</h1>
        {/* eslint-disable-next-line i18next/no-literal-string -- outside any locale, so no translations are loaded */}
        <p className="text-muted-foreground">Halaman tidak ditemukan · Page not found</p>
      </main>
    </RootDocument>
  );
}
