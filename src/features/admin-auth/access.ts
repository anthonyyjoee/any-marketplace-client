import 'server-only';

import { ApiError, unwrap } from '@/lib/api/api-error';
import { serverApi } from '@/lib/api/server';
import { getServerAccessToken } from '@/lib/supabase/server';
import type { components } from '@/types/api';

export type Profile = components['schemas']['Profile'];

export type AdminAccess =
  { status: 'guest' } | { status: 'forbidden' } | { status: 'admin'; profile: Profile };

/**
 * Who is looking at the admin area. The role comes from the API (the profile row), never from the
 * token alone, so a role change applies on the next request.
 */
export async function getAdminAccess(): Promise<AdminAccess> {
  const accessToken = await getServerAccessToken();
  if (!accessToken) return { status: 'guest' };

  try {
    const { data: profile } = await unwrap(serverApi({ accessToken }).GET('/api/v1/me'));
    return profile.role === 'admin' ? { status: 'admin', profile } : { status: 'forbidden' };
  } catch (error) {
    // The session ended between the cookie check and the API call.
    if (error instanceof ApiError && error.status === 401) return { status: 'guest' };
    throw error;
  }
}
