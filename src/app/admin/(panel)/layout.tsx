import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { ADMIN_LOGIN, getAdminAccess } from '@/features/admin-auth';

/**
 * Guards every admin page: guests go to the admin sign-in, signed-in customers go there with a
 * "not an admin" message. The API checks the role again on every admin request.
 */
export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const access = await getAdminAccess();
  if (access.status === 'guest') redirect(ADMIN_LOGIN);
  if (access.status === 'forbidden') redirect(`${ADMIN_LOGIN}?error=forbidden`);

  return <div className="min-h-screen bg-background">{children}</div>;
}
