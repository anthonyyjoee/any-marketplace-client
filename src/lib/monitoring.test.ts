import type { ErrorEvent } from '@sentry/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sentry = vi.hoisted(() => ({ init: vi.fn(), captureException: vi.fn() }));
vi.mock('@sentry/browser', () => sentry);

const env = vi.hoisted(() => ({
  NEXT_PUBLIC_SENTRY_DSN: undefined as string | undefined,
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: undefined as string | undefined,
}));
vi.mock('@/env', () => ({ env }));

async function load() {
  vi.resetModules();
  return import('./monitoring');
}

describe('monitoring', () => {
  beforeEach(() => {
    sentry.init.mockClear();
    sentry.captureException.mockClear();
  });

  afterEach(() => {
    env.NEXT_PUBLIC_SENTRY_DSN = undefined;
    env.NEXT_PUBLIC_SENTRY_ENVIRONMENT = undefined;
  });

  it('loads nothing and reports nothing without a DSN', async () => {
    const { startMonitoring, reportError } = await load();

    startMonitoring();
    reportError(new Error('boom'));
    await vi.waitFor(() => Promise.resolve());

    expect(sentry.init).not.toHaveBeenCalled();
    expect(sentry.captureException).not.toHaveBeenCalled();
  });

  it('starts once, without personal data, and reports caught errors', async () => {
    env.NEXT_PUBLIC_SENTRY_DSN = 'https://key@o1.ingest.sentry.io/2';
    env.NEXT_PUBLIC_SENTRY_ENVIRONMENT = 'staging';
    const { startMonitoring, reportError } = await load();
    const error = new Error('boom');

    startMonitoring();
    reportError(error);

    await vi.waitFor(() => {
      expect(sentry.captureException).toHaveBeenCalledWith(error);
    });
    expect(sentry.init).toHaveBeenCalledOnce();
    expect(sentry.init).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn: 'https://key@o1.ingest.sentry.io/2',
        environment: 'staging',
        tracesSampleRate: 0,
        dataCollection: expect.objectContaining({ userInfo: false, cookies: false }) as unknown,
      }),
    );
  });
});

describe('scrubEvent', () => {
  it('drops query strings, fragments and the user', async () => {
    const { scrubEvent } = await load();
    const event = {
      type: undefined,
      request: { url: 'https://shop.test/en/orders/lookup?token=secret#top' },
      user: { email: 'someone@example.com' },
      breadcrumbs: [
        { category: 'navigation', data: { from: '/auth/callback?code=abc', to: '/en/account' } },
        { category: 'fetch', data: { url: 'https://api.test/orders?token=secret', method: 'GET' } },
      ],
    } satisfies ErrorEvent;

    const scrubbed = scrubEvent(event);

    expect(scrubbed.request?.url).toBe('https://shop.test/en/orders/lookup');
    expect(scrubbed.user).toBeUndefined();
    expect(scrubbed.breadcrumbs?.[0]?.data).toEqual({ from: '/auth/callback', to: '/en/account' });
    expect(scrubbed.breadcrumbs?.[1]?.data).toEqual({
      url: 'https://api.test/orders',
      method: 'GET',
    });
  });
});
