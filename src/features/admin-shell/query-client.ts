import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/lib/api/api-error';

import { ADMIN_QUERY_RETRIES, ADMIN_STALE_TIME_MS } from './admin-shell.constants';

type AdminQueryClientOptions = {
  /** Called when the API says the session is gone, from any query or mutation. */
  onUnauthenticated: () => void;
  /** Called when the API wants two-step sign-in, which this admin hasn't set up yet. */
  onMfaRequired: () => void;
};

const isUnauthenticated = (error: unknown) => error instanceof ApiError && error.status === 401;
const isMfaRequired = (error: unknown) =>
  error instanceof ApiError && error.code === 'MFA_REQUIRED';

/** A 4xx answer won't change by asking again; a network failure or a 5xx might. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500;
  return !isClientError && failureCount < ADMIN_QUERY_RETRIES;
}

/**
 * The admin's TanStack Query client: one per browser tab, signing out when the session ends and
 * sending the admin to set up two-step sign-in when the API asks for it.
 */
export function createAdminQueryClient({
  onUnauthenticated,
  onMfaRequired,
}: AdminQueryClientOptions) {
  const handleError = (error: unknown) => {
    if (isUnauthenticated(error)) onUnauthenticated();
    else if (isMfaRequired(error)) onMfaRequired();
  };
  return new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: { staleTime: ADMIN_STALE_TIME_MS, retry: shouldRetry },
      mutations: { retry: false },
    },
  });
}
