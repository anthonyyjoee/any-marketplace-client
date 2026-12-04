import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

import { supabaseKey, supabaseUrl } from './config';

let client: SupabaseClient | undefined;

/** The browser's Supabase client, for `supabase.auth.*` in Client Components. One per tab. */
export function getSupabaseBrowserClient(): SupabaseClient {
  client ??= createBrowserClient(supabaseUrl, supabaseKey);
  return client;
}
