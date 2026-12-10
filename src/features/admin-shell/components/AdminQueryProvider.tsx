'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ReactNode } from 'react';

import { ADMIN_SECURITY } from '@/config/admin';

import { createAdminQueryClient } from '../query-client';
import { signOutToLogin } from '../session';

type AdminQueryProviderProps = { children: ReactNode };

/**
 * TanStack Query for the admin pages. An expired session sends the admin to sign in again; an API
 * that wants two-step sign-in sends them to set it up.
 */
export function AdminQueryProvider({ children }: AdminQueryProviderProps) {
  const router = useRouter();
  const [queryClient] = useState(() =>
    createAdminQueryClient({
      onUnauthenticated: () => void signOutToLogin(router),
      onMfaRequired: () => router.push(ADMIN_SECURITY),
    }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
