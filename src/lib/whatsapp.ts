/**
 * A wa.me link that opens a chat with `phone` (E.164, e.g. +628123456789), optionally with a
 * message already typed. wa.me wants the number as digits only.
 */
export function whatsappUrl(phone: string, message?: string): string {
  const url = new URL(`https://wa.me/${phone.replace(/\D/g, '')}`);
  if (message) url.searchParams.set('text', message);
  return url.toString();
}
