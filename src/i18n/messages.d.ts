import type messages from '../../messages/id.json';
import type { routing } from './routing';

// Typed translations: an unknown key in t('...') is a type error. id.json is the reference file;
// `npm run i18n:check` keeps en.json in step with it.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
