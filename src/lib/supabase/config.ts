import { env } from '@/env';

/** The Supabase project the client signs users in with (auth only; never tables). */
export const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
