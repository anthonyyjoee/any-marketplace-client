import type { components } from '@/types/api';

export type ApiErrorBody = components['schemas']['Error'];
export type ApiErrorCode = ApiErrorBody['error']['code'];

function isApiErrorBody(body: unknown): body is ApiErrorBody {
  if (typeof body !== 'object' || body === null || !('error' in body)) return false;
  const { error } = body;
  return typeof error === 'object' && error !== null && 'code' in error;
}

/** A failed API call. Show users `t(\`errors.${code}\`)`, never `message`. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly details: unknown;

  constructor(status: number, body: unknown) {
    // A body outside the contract (a proxy's HTML error page, say) is reported as INTERNAL_ERROR.
    const error = isApiErrorBody(body)
      ? body.error
      : { code: 'INTERNAL_ERROR' as const, message: `Unexpected ${status} response` };
    super(error.message);
    this.name = 'ApiError';
    this.code = error.code;
    this.status = status;
    this.details = 'details' in error ? error.details : undefined;
  }
}

type FetchResult<T> = { data?: T; error?: unknown; response: Response };

/** Resolves to the response body, or throws an `ApiError` (see `docs/how-to/call-the-api.md`). */
export async function unwrap<T>(request: Promise<FetchResult<T>>): Promise<T> {
  const { data, error, response } = await request;
  if (error !== undefined || !response.ok) throw new ApiError(response.status, error);
  return data as T;
}
