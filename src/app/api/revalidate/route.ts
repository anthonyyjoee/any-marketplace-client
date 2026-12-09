import { revalidateTag } from 'next/cache';
import { z } from 'zod';

import { readSecret } from '@/env.server';
import { safeEqual } from '@/lib/safe-equal';

/** Cache tags the API sends: `products`, `categories`, `product:<id>`, `content:<key>`. */
const TAG = /^[a-z]+(?::[\w-]{1,64})?$/;

const body = z.object({ tags: z.array(z.string().regex(TAG)).min(1).max(50) });

function error(status: number, code: string, message: string): Response {
  return Response.json({ error: { code, message } }, { status });
}

/**
 * POST /api/revalidate, called by the API after products, categories or page content change.
 * `Authorization: Bearer <REVALIDATE_SECRET>` and `{ "tags": [...] }`; the pages cached under
 * those tags expire at once, so the next visit renders them fresh.
 */
export async function POST(request: Request): Promise<Response> {
  const secret = readSecret('REVALIDATE_SECRET');
  if (!secret) return error(503, 'NOT_CONFIGURED', 'Revalidation is not set up');

  const authorization = request.headers.get('authorization') ?? '';
  if (!(await safeEqual(authorization, `Bearer ${secret}`))) {
    return error(401, 'UNAUTHENTICATED', 'Invalid revalidation secret');
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return error(400, 'VALIDATION_ERROR', 'Expected { "tags": string[] }');

  const tags = [...new Set(parsed.data.tags)];
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ data: { revalidated: tags } });
}
