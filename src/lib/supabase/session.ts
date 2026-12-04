import { createServerClient } from '@supabase/ssr';
import type { NextRequest, NextResponse } from 'next/server';

import { supabaseKey, supabaseUrl } from './config';

/**
 * Refreshes the Supabase session on every page request (called from the proxy): a near-expiry
 * access token is swapped for a new one, and the new cookies go both to this request, so Server
 * Components see them, and to the response, so the browser keeps them.
 */
export async function refreshSession(
  request: NextRequest,
  response: NextResponse,
): Promise<NextResponse> {
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // Keeps CDNs from caching a response that carries someone's session cookies.
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });
  // Must run before anything reads the session; getClaims refreshes when needed.
  await supabase.auth.getClaims();
  return response;
}
