/** Compares two strings in constant time, by their SHA-256 digests so the length doesn't leak. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all(
    [a, b].map(
      async (value) => new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))),
    ),
  );
  let difference = 0;
  for (let i = 0; i < left!.length; i++) difference |= left![i]! ^ right![i]!;
  return difference === 0;
}
