import 'server-only';

import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

import { supabaseKey, supabaseUrl } from './config';

/**
 * A Supabase client for Server Components, Server Actions and route handlers, reading the session
 * from the request cookies. Create one per request.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient> {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components can't set cookies. The proxy already refreshed the session, so
          // there is nothing to write here.
        }
      },
    },
  });
}

/** The signed-in user's access token for API calls from the server, or undefined for guests. */
export async function getServerAccessToken(): Promise<string | undefined> {
  const supabase = await getSupabaseServerClient();
  // getClaims verifies the token first, so an expired or forged cookie gives no token.
  const { data } = await supabase.auth.getClaims();
  if (!data) return undefined;
  const { data: session } = await supabase.auth.getSession();
  return session.session?.access_token;
}
