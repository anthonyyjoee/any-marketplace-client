import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { ADMIN_LOGIN, ADMIN_VERIFY } from '@/config/admin';
import { getAdminAccess } from '@/features/admin-auth';
import { AdminShell } from '@/features/admin-shell';

/**
 * Guards every admin page: guests go to the admin sign-in, signed-in customers go there with a
 * "not an admin" message; admins with an authenticator app enter its code first. The API checks the
 * role again on every admin request.
 */
export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const access = await getAdminAccess();
  if (access.status === 'guest') redirect(ADMIN_LOGIN);
  if (access.status === 'forbidden') redirect(`${ADMIN_LOGIN}?error=forbidden`);
  if (access.status === 'mfa') redirect(ADMIN_VERIFY);

  const { profile } = access;
  return <AdminShell userLabel={profile.name ?? profile.email ?? ''}>{children}</AdminShell>;
}
