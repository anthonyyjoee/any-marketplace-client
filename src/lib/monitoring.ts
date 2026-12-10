import type * as SentryBrowser from '@sentry/browser';
import type { ErrorEvent } from '@sentry/browser';

import { env } from '@/env';

type Sentry = typeof SentryBrowser;

let loading: Promise<Sentry | null> | undefined;

/** A URL without its query and fragment, where order tokens and auth codes travel. */
export function scrubUrl(url: string): string {
  return url.split(/[?#]/, 1)[0] ?? '';
}

/** Drops what could identify a customer or open their order before an event leaves the browser. */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request?.url) event.request.url = scrubUrl(event.request.url);
  delete event.user;
  for (const crumb of event.breadcrumbs ?? []) {
    for (const key of ['url', 'from', 'to'] as const) {
      const value: unknown = crumb.data?.[key];
      if (typeof value === 'string' && crumb.data) crumb.data[key] = scrubUrl(value);
    }
  }
  return event;
}

/**
 * Sentry for browser errors, loaded on first use and only when a DSN is set: without one no
 * Sentry code is downloaded.
 */
function sentry(dsn = env.NEXT_PUBLIC_SENTRY_DSN): Promise<Sentry | null> {
  if (!dsn || typeof window === 'undefined') return Promise.resolve(null);
  loading ??= import('@sentry/browser').then((module) => {
    module.init({
      dsn,
      environment: env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? 'production',
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
      },
      tracesSampleRate: 0,
      beforeSend: scrubEvent,
    });
    return module;
  });
  return loading;
}

/** Starts catching uncaught errors and rejected promises in the browser. */
export function startMonitoring(): void {
  void sentry();
}

/** Reports an error a page caught, e.g. in its error boundary. */
export function reportError(error: unknown): void {
  void sentry().then((module) => module?.captureException(error));
}
