import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';
import type { components } from '@/types/api';

export type Profile = components['schemas']['Profile'];

/** The signed-in customer's profile, or null for a guest. */
export async function fetchProfile(): Promise<Profile | null> {
  const { data: session } = await getSupabaseBrowserClient().auth.getSession();
  if (!session.session) return null;
  const { data } = await unwrap(browserApi.GET('/api/v1/me'));
  return data;
}
