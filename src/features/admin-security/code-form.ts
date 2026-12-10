import { z } from 'zod';

/** Authenticator apps show six digits; spaces copied with them are dropped. */
export const codeSchema = z.object({
  code: z
    .string()
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\d{6}$/, 'codeFormat')),
});

export type CodeValues = z.input<typeof codeSchema>;
