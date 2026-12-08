import { ADMIN_LOGIN } from '@/config/admin';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

type Navigation = { replace: (href: string) => void; refresh: () => void };

/**
 * Ends the session in this browser and goes to the admin sign-in. `refresh` drops the pages
 * rendered for the signed-in admin, so going back can't show them.
 */
export async function signOutToLogin(router: Navigation): Promise<void> {
  await getSupabaseBrowserClient().auth.signOut();
  router.replace(ADMIN_LOGIN);
  router.refresh();
}
