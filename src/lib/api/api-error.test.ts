import { describe, expect, it } from 'vitest';

import { ApiError, unwrap } from './api-error';

const notFound = { error: { code: 'NOT_FOUND', message: 'Product not found' } } as const;

describe('ApiError', () => {
  it('takes code, message and details from a contract error body', () => {
    const error = new ApiError(400, {
      error: { code: 'VALIDATION_ERROR', message: 'Invalid', details: [{ path: 'body.name' }] },
    });

    expect(error).toMatchObject({ code: 'VALIDATION_ERROR', status: 400, message: 'Invalid' });
    expect(error.details).toEqual([{ path: 'body.name' }]);
  });

  it('reports a body outside the contract as INTERNAL_ERROR', () => {
    const error = new ApiError(502, '<html>Bad gateway</html>');

    expect(error).toMatchObject({ code: 'INTERNAL_ERROR', status: 502, details: undefined });
  });
});

describe('unwrap', () => {
  it('resolves to the body of a successful response', async () => {
    const body = { data: { status: 'ok' } };

    await expect(
      unwrap(Promise.resolve({ data: body, response: new Response(null, { status: 200 }) })),
    ).resolves.toBe(body);
  });

  it('throws an ApiError for an error response', async () => {
    const request = Promise.resolve({
      error: notFound,
      response: new Response(null, { status: 404 }),
    });

    await expect(unwrap(request)).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404 });
  });
});
