import { MutationObserver } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import { createAdminQueryClient, shouldRetry } from './query-client';

function apiError(status: number, code: string): ApiError {
  return new ApiError(status, { error: { code, message: code } });
}

describe('createAdminQueryClient', () => {
  it('reports an ended session from a query or a mutation', async () => {
    const onUnauthenticated = vi.fn();
    const client = createAdminQueryClient({ onUnauthenticated, onMfaRequired: vi.fn() });
    const expired = () => Promise.reject(apiError(401, 'UNAUTHENTICATED'));

    await expect(client.fetchQuery({ queryKey: ['list'], queryFn: expired })).rejects.toThrow();
    await expect(new MutationObserver(client, { mutationFn: expired }).mutate()).rejects.toThrow();

    expect(onUnauthenticated).toHaveBeenCalledTimes(2);
  });

  it('reports an API that wants two-step sign-in', async () => {
    const onMfaRequired = vi.fn();
    const client = createAdminQueryClient({ onUnauthenticated: vi.fn(), onMfaRequired });
    const needsMfa = () => Promise.reject(apiError(403, 'MFA_REQUIRED'));

    await expect(client.fetchQuery({ queryKey: ['list'], queryFn: needsMfa })).rejects.toThrow();

    expect(onMfaRequired).toHaveBeenCalledOnce();
  });

  it('ignores other failures', async () => {
    const onUnauthenticated = vi.fn();
    const onMfaRequired = vi.fn();
    const client = createAdminQueryClient({ onUnauthenticated, onMfaRequired });
    const forbidden = () => Promise.reject(apiError(403, 'FORBIDDEN'));

    await expect(client.fetchQuery({ queryKey: ['list'], queryFn: forbidden })).rejects.toThrow();

    expect(onUnauthenticated).not.toHaveBeenCalled();
    expect(onMfaRequired).not.toHaveBeenCalled();
  });
});

describe('shouldRetry', () => {
  it('never retries an answer from the API that rejects the request', () => {
    expect(shouldRetry(0, apiError(404, 'NOT_FOUND'))).toBe(false);
    expect(shouldRetry(0, apiError(409, 'SLUG_TAKEN'))).toBe(false);
  });

  it('retries network failures and server errors a few times', () => {
    expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true);
    expect(shouldRetry(1, apiError(503, 'INTERNAL_ERROR'))).toBe(true);
    expect(shouldRetry(2, apiError(503, 'INTERNAL_ERROR'))).toBe(false);
  });
});
